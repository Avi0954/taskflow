import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!mongoose.isValidObjectId(payload.userId)) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    req.userId = payload.userId;
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const user = await User.findById(req.userId).select("_id");
    if (!user) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    next();
  } catch (error) {
    next(error);
  }
}
