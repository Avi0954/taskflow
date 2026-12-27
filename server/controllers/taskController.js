import mongoose from "mongoose";
import Task from "../models/Task.js";

const priorities = ["Low", "Medium", "High"];
const statuses = ["Pending", "In Progress", "Completed"];

function validateTask(body, partial = false) {
  if (!partial && !String(body.title || "").trim()) return "Title is required";
  if (body.title !== undefined && (!String(body.title).trim() || String(body.title).length > 120)) return "Title must be between 1 and 120 characters";
  if (body.description !== undefined && String(body.description).length > 1000) return "Description must be at most 1000 characters";
  if (body.priority !== undefined && !priorities.includes(body.priority)) return "Invalid priority";
  if (body.status !== undefined && !statuses.includes(body.status)) return "Invalid status";
  if (body.dueDate && Number.isNaN(Date.parse(body.dueDate))) return "Invalid due date";
  return null;
}

export async function listTasks(req, res, next) {
  try {
    const { search = "", status, priority } = req.query;
    const filter = { user: req.userId };
    if (status && statuses.includes(status)) filter.status = status;
    if (priority && priorities.includes(priority)) filter.priority = priority;
    if (search) filter.title = { $regex: String(search).slice(0, 100), $options: "i" };
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const validationError = validateTask(req.body);
    if (validationError) return res.status(400).json({ message: validationError });
    const task = await Task.create({
      user: req.userId,
      title: String(req.body.title).trim(),
      description: req.body.description || "",
      priority: req.body.priority || "Medium",
      status: req.body.status || "Pending",
      dueDate: req.body.dueDate || null
    });
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid task ID" });
    const validationError = validateTask(req.body, true);
    if (validationError) return res.status(400).json({ message: validationError });

    const updates = {};
    for (const field of ["title", "description", "priority", "status", "dueDate"]) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    if (updates.title !== undefined) updates.title = String(updates.title).trim();

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ task });
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid task ID" });
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (error) {
    next(error);
  }
}
