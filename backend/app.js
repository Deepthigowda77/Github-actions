import express from "express";
import cors from "cors";

export function createApp(pool) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", message: "Student Attendance API is running" });
  });

  app.get("/api/students", async (_req, res) => {
    try {
      const result = await pool.query(
        `SELECT s.id, s.name, s.email, s.course,
          a.status AS today_status
         FROM students s
         LEFT JOIN attendance a
           ON a.student_id = s.id AND a.attendance_date = CURRENT_DATE
         ORDER BY s.name ASC`
      );
      res.json(result.rows);
    } catch (error) {
      console.error("GET /api/students:", error.message);
      res.status(500).json({ error: "Could not fetch students" });
    }
  });

  app.post("/api/students", async (req, res) => {
    const { name, email, course } = req.body;
    if (![name, email, course].every((value) =>
      typeof value === "string" && value.trim()
    )) {
      return res.status(400).json({ error: "Name, email and course are required" });
    }

    try {
      const result = await pool.query(
        `INSERT INTO students (name, email, course)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, course`,
        [name.trim(), email.trim(), course.trim()]
      );
      res.status(201).json({ ...result.rows[0], today_status: null });
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({ error: "A student with this email already exists" });
      }
      console.error("POST /api/students:", error.message);
      res.status(500).json({ error: "Could not create student" });
    }
  });

  app.put("/api/students/:id", async (req, res) => {
    const { name, email, course } = req.body;
    if (![name, email, course].every((value) =>
      typeof value === "string" && value.trim()
    )) {
      return res.status(400).json({ error: "Name, email and course are required" });
    }

    try {
      const result = await pool.query(
        `UPDATE students SET name = $1, email = $2, course = $3
         WHERE id = $4 RETURNING id, name, email, course`,
        [name.trim(), email.trim(), course.trim(), req.params.id]
      );
      if (!result.rowCount) return res.status(404).json({ error: "Student not found" });
      res.json(result.rows[0]);
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({ error: "A student with this email already exists" });
      }
      console.error("PUT /api/students:", error.message);
      res.status(500).json({ error: "Could not update student" });
    }
  });

  app.delete("/api/students/:id", async (req, res) => {
    try {
      const result = await pool.query(
        "DELETE FROM students WHERE id = $1 RETURNING id",
        [req.params.id]
      );
      if (!result.rowCount) return res.status(404).json({ error: "Student not found" });
      res.status(204).end();
    } catch (error) {
      console.error("DELETE /api/students:", error.message);
      res.status(500).json({ error: "Could not delete student" });
    }
  });

  app.put("/api/students/:id/attendance", async (req, res) => {
    const { status } = req.body;
    if (!["Present", "Absent"].includes(status)) {
      return res.status(400).json({ error: "Status must be Present or Absent" });
    }

    try {
      const result = await pool.query(
        `INSERT INTO attendance (student_id, attendance_date, status)
         VALUES ($1, CURRENT_DATE, $2)
         ON CONFLICT (student_id, attendance_date)
         DO UPDATE SET status = EXCLUDED.status
         RETURNING student_id, attendance_date, status`,
        [req.params.id, status]
      );
      res.json(result.rows[0]);
    } catch (error) {
      if (error.code === "23503") return res.status(404).json({ error: "Student not found" });
      console.error("PUT /api/students/:id/attendance:", error.message);
      res.status(500).json({ error: "Could not save attendance" });
    }
  });

  return app;
}
