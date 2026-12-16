import { Router } from "express";

export function createAttendanceRoutes(database) {
  const router = Router();

  router.get("/", async (req, res) => {
    const date = req.query.date;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: "A date in YYYY-MM-DD format is required" });
    }
    try {
      const result = await database.query(
        "SELECT student_id, status FROM attendance WHERE attendance_date = $1",
        [date]
      );
      res.json(result.rows);
    } catch {
      res.status(500).json({ error: "Unable to fetch attendance" });
    }
  });

  router.put("/:studentId", async (req, res) => {
    const { date, status } = req.body;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !["present", "absent"].includes(status)) {
      return res.status(400).json({ error: "Valid date and status (present or absent) are required" });
    }
    try {
      const result = await database.query(
        `INSERT INTO attendance (student_id, attendance_date, status)
         VALUES ($1, $2, $3)
         ON CONFLICT (student_id, attendance_date)
         DO UPDATE SET status = EXCLUDED.status
         RETURNING student_id, attendance_date, status`,
        [Number(req.params.studentId), date, status]
      );
      res.json(result.rows[0]);
    } catch (error) {
      if (error.code === "23503") return res.status(404).json({ error: "Student not found" });
      res.status(500).json({ error: "Unable to save attendance" });
    }
  });

  return router;
}
