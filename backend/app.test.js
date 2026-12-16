import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "./app.js";

function createFakePool() {
  return {
    query: async (sql, values = []) => {
      if (sql.includes("INSERT INTO students")) {
        return { rows: [{ id: 1, name: values[0], email: values[1], course: values[2] }] };
      }
      if (sql.includes("SELECT s.id")) return { rows: [] };
      return { rows: [], rowCount: 0 };
    }
  };
}

const app = createApp(createFakePool());

test("GET /api/health reports API status", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
});

test("GET /api/students returns a list", async () => {
  const response = await request(app).get("/api/students");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, []);
});

test("POST /api/students validates required fields", async () => {
  const response = await request(app).post("/api/students").send({ name: "Asha" });
  assert.equal(response.status, 400);
});

test("POST /api/students creates a student", async () => {
  const response = await request(app).post("/api/students").send({
    name: "Asha Rao",
    email: "asha@example.com",
    course: "Computer Science"
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.name, "Asha Rao");
});
