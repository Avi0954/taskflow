import mongoose from "mongoose";

export async function connectDB() {
  if (!process.env.MONGO_URI?.trim()) {
    throw new Error("MONGO_URI is required");
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
}
