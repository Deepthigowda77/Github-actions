import { Router } from "express";
import { createStudentController } from "../controllers/studentController.js";

export function createStudentRoutes(database) {
  const router = Router();
  const controller = createStudentController(database);

  router.get("/", controller.getStudents);
  router.post("/", controller.createStudent);
  router.put("/:id", controller.updateStudent);
  router.delete("/:id", controller.deleteStudent);

  return router;
}
