import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "./app.js";

function makeFakeDatabase() {
  const students = [];
  let nextId = 1;

  return {
    students,
    async query(sql, params = []) {
      if (sql.includes("INSERT INTO students")) {
        const row = { id: nextId++, name: params[0], class_name: params[1] };
        students.push(row);
        return { rows: [row], rowCount: 1 };
      }
      if (sql.includes("SELECT id, name, class_name FROM students")) {
        return { rows: students, rowCount: students.length };
      }
      if (sql.includes("UPDATE students")) {
        const row = students.find((student) => student.id === params[2]);
        if (!row) return { rows: [], rowCount: 0 };
        row.name = params[0];
        row.class_name = params[1];
        return { rows: [row], rowCount: 1 };
      }
      if (sql.includes("DELETE FROM students")) {
        const index = students.findIndex((student) => student.id === params[0]);
        if (index === -1) return { rows: [], rowCount: 0 };
        students.splice(index, 1);
        return { rows: [], rowCount: 1 };
      }
      if (sql.includes("SELECT student_id, status FROM attendance")) {
        return { rows: [], rowCount: 0 };
      }
      if (sql.includes("INSERT INTO attendance")) {
        return { rows: [{ student_id: params[0], attendance_date: params[1], status: params[2] }], rowCount: 1 };
      }
      throw new Error(`Unexpected SQL in test: ${sql}`);
    }
  };
}

test("health endpoint returns ok", async () => {
  const app = createApp(makeFakeDatabase());
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
});

test("student can be created and listed", async () => {
  const app = createApp(makeFakeDatabase());
  const created = await request(app).post("/api/students").send({ name: "Asha", className: "5A" });
  assert.equal(created.status, 201);
  assert.equal(created.body.name, "Asha");

  const listed = await request(app).get("/api/students");
  assert.equal(listed.status, 200);
  assert.equal(listed.body.length, 1);
});

test("student creation validates required fields", async () => {
  const app = createApp(makeFakeDatabase());
  const response = await request(app).post("/api/students").send({ name: " ", className: "5A" });
  assert.equal(response.status, 400);
});

test("attendance endpoint validates status", async () => {
  const app = createApp(makeFakeDatabase());
  const response = await request(app)
    .put("/api/attendance/1")
    .send({ date: "2026-12-16", status: "maybe" });
  assert.equal(response.status, 400);
});
