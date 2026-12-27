import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import Task from "../models/Task.js";
import User from "../models/User.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "taskflow-api-test-secret";

let mongo;
let app;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = (await import("../server.js")).default;
});

beforeEach(async () => {
  await Promise.all([Task.deleteMany({}), User.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

async function registerUser(overrides = {}) {
  const credentials = {
    name: "Test User",
    email: `user-${Date.now()}-${Math.random()}@example.com`,
    password: "password123",
    ...overrides
  };
  const response = await request(app).post("/api/auth/register").send(credentials);
  return { ...response.body, status: response.status, credentials };
}

describe("authentication API", () => {
  it("registers users and issues a token", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: "test@example.com",
      password: "password123"
    });

    expect(response.status).toBe(201);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user.email).toBe("test@example.com");
  });

  it("rejects missing registration fields and malformed email addresses", async () => {
    const missing = await request(app).post("/api/auth/register").send({ email: "test@example.com" });
    const invalidEmail = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: "not-an-email",
      password: "password123"
    });
    const invalidPassword = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: "short-password@example.com",
      password: "short"
    });
    const tooLongPassword = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: "long-password@example.com",
      password: "a".repeat(73)
    });

    expect(missing.status).toBe(400);
    expect(invalidEmail.status).toBe(400);
    expect(invalidPassword.status).toBe(400);
    expect(tooLongPassword.status).toBe(400);
  });

  it("rejects duplicate email registration", async () => {
    await registerUser({ email: "duplicate@example.com" });
    const duplicate = await request(app).post("/api/auth/register").send({
      name: "Second User",
      email: "duplicate@example.com",
      password: "password123"
    });

    expect(duplicate.status).toBe(409);
  });

  it("logs in with valid credentials and rejects invalid credentials", async () => {
    await registerUser({ email: "login@example.com" });
    const valid = await request(app).post("/api/auth/login").send({
      email: "login@example.com",
      password: "password123"
    });
    const invalid = await request(app).post("/api/auth/login").send({
      email: "login@example.com",
      password: "wrong-password"
    });

    expect(valid.status).toBe(200);
    expect(valid.body.token).toEqual(expect.any(String));
    expect(invalid.status).toBe(401);
  });

  it("rejects malformed JSON request bodies", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{");

    expect(response.status).toBe(400);
  });
});

describe("task API", () => {
  it("requires authentication", async () => {
    const response = await request(app).get("/api/tasks");
    expect(response.status).toBe(401);
  });

  it("accepts maximum title and description lengths with allowed enum values", async () => {
    const account = await registerUser();
    const response = await request(app).post("/api/tasks")
      .set({ Authorization: `Bearer ${account.token}` })
      .send({
        title: "T".repeat(120),
        description: "D".repeat(1000),
        priority: "Low",
        status: "In Progress"
      });

    expect(response.status).toBe(201);
    expect(response.body.task.title).toHaveLength(120);
    expect(response.body.task.description).toHaveLength(1000);
  });

  it("creates, lists, updates and deletes a task", async () => {
    const account = await registerUser();
    const auth = { Authorization: `Bearer ${account.token}` };
    const created = await request(app).post("/api/tasks").set(auth).send({
      title: "Write integration tests",
      description: "Exercise the API",
      priority: "High",
      status: "Pending"
    });
    const listed = await request(app).get("/api/tasks").set(auth);
    const updated = await request(app).put(`/api/tasks/${created.body.task._id}`).set(auth)
      .send({ status: "Completed" });
    const deleted = await request(app).delete(`/api/tasks/${created.body.task._id}`).set(auth);

    expect(created.status).toBe(201);
    expect(listed.status).toBe(200);
    expect(listed.body.tasks).toHaveLength(1);
    expect(updated.status).toBe(200);
    expect(updated.body.task.status).toBe("Completed");
    expect(deleted.status).toBe(200);
  });

  it("rejects invalid task input and malformed task IDs", async () => {
    const account = await registerUser();
    const auth = { Authorization: `Bearer ${account.token}` };
    const invalidTasks = [
      { description: "Missing title" },
      { title: "T".repeat(121) },
      { title: "Valid title", description: "x".repeat(1001) },
      { title: "Valid title", priority: "Urgent" },
      { title: "Valid title", status: "Blocked" },
      { title: "Valid title", dueDate: "2026-02-30" },
      { title: "Valid title", dueDate: "February 10, 2026" }
    ];
    const responses = await Promise.all(
      invalidTasks.map((task) => request(app).post("/api/tasks").set(auth).send(task))
    );
    const invalidId = await request(app).put("/api/tasks/not-an-object-id").set(auth).send({ status: "Completed" });

    expect(responses.every((response) => response.status === 400)).toBe(true);
    expect(invalidId.status).toBe(400);
  });

  it("does not allow users to read, update, or delete another user's tasks", async () => {
    const owner = await registerUser();
    const other = await registerUser();
    const ownerAuth = { Authorization: `Bearer ${owner.token}` };
    const otherAuth = { Authorization: `Bearer ${other.token}` };
    const created = await request(app).post("/api/tasks").set(ownerAuth).send({ title: "Private task" });
    const taskId = created.body.task._id;

    const list = await request(app).get("/api/tasks").set(otherAuth);
    const update = await request(app).put(`/api/tasks/${taskId}`).set(otherAuth).send({ title: "Hijacked" });
    const deletion = await request(app).delete(`/api/tasks/${taskId}`).set(otherAuth);
    const ownerList = await request(app).get("/api/tasks").set(ownerAuth);

    expect(list.body.tasks).toHaveLength(0);
    expect(update.status).toBe(404);
    expect(deletion.status).toBe(404);
    expect(ownerList.body.tasks[0].title).toBe("Private task");
  });

  it("rejects a token after its user has been deleted", async () => {
    const account = await registerUser();
    await User.findByIdAndDelete(account.user.id);

    const response = await request(app)
      .get("/api/tasks")
      .set({ Authorization: `Bearer ${account.token}` });

    expect(response.status).toBe(401);
  });
});
