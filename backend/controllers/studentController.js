export function createStudentController(database) {
  return {
    async getStudents(req, res) {
      try {
        const search = String(req.query.search || "");
        const result = await database.query(
          `SELECT id, name, class_name FROM students
           WHERE name ILIKE $1 OR class_name ILIKE $1
           ORDER BY id DESC`,
          [`%${search}%`]
        );
        res.json(result.rows);
      } catch {
        res.status(500).json({ error: "Unable to fetch students" });
      }
    },

    async createStudent(req, res) {
      const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
      const className = typeof req.body.className === "string" ? req.body.className.trim() : "";
      if (!name || !className) {
        return res.status(400).json({ error: "Student name and class are required" });
      }
      try {
        const result = await database.query(
          "INSERT INTO students (name, class_name) VALUES ($1, $2) RETURNING id, name, class_name",
          [name, className]
        );
        res.status(201).json(result.rows[0]);
      } catch {
        res.status(500).json({ error: "Unable to create student" });
      }
    },

    async updateStudent(req, res) {
      const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
      const className = typeof req.body.className === "string" ? req.body.className.trim() : "";
      if (!name || !className) {
        return res.status(400).json({ error: "Student name and class are required" });
      }
      try {
        const result = await database.query(
          "UPDATE students SET name = $1, class_name = $2 WHERE id = $3 RETURNING id, name, class_name",
          [name, className, Number(req.params.id)]
        );
        if (!result.rowCount) return res.status(404).json({ error: "Student not found" });
        res.json(result.rows[0]);
      } catch {
        res.status(500).json({ error: "Unable to update student" });
      }
    },

    async deleteStudent(req, res) {
      try {
        const result = await database.query("DELETE FROM students WHERE id = $1", [Number(req.params.id)]);
        if (!result.rowCount) return res.status(404).json({ error: "Student not found" });
        res.status(204).end();
      } catch {
        res.status(500).json({ error: "Unable to delete student" });
      }
    }
  };
}
