const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// MongoDB Connection
const mongoURI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/StudentDashboard";

mongoose
  .connect(mongoURI)
  .then(() => console.log("🔥 MongoDB Connected Successfully"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// Schema
const studentSchema = new mongoose.Schema({
  name: { type: String, required: [true, "Name is required"] },
  email: { type: String, required: [true, "Email is required"], unique: true },
  course: { type: String, required: [true, "Course is required"] },
  phone: { type: String, required: [true, "Phone is required"] },
  createdAt: { type: Date, default: Date.now },
});

const Student = mongoose.model("Student", studentSchema);

// CREATE
app.post("/api/students", async (req, res) => {
  try {
    const { name, email, course, phone } = req.body;

    if (!name || !email || !course || !phone)
      return res.status(400).json({ message: "All fields are required!" });

    const exists = await Student.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already exists!" });

    const saved = await new Student(req.body).save();
    res.status(201).json(saved);

  } catch (error) {
    console.error("POST Error:", error);
    res.status(500).json({ message: error.message || "Server error!" });
  }
});

// READ
app.get("/api/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    console.error("GET Error:", error);
    res.status(500).json({ message: "Failed to fetch data!" });
  }
});

// UPDATE
app.put("/api/students/:id", async (req, res) => {
  try {
    const { email } = req.body;

    const duplicate = await Student.findOne({ email, _id: { $ne: req.params.id } });
    if (duplicate) return res.status(400).json({ message: "Email already exists!" });

    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });

    if (!updated) return res.status(404).json({ message: "Student not found!" });

    res.json(updated);

  } catch (error) {
    console.error("UPDATE Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// DELETE
app.delete("/api/students/:id", async (req, res) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);

    if (!deleted) return res.status(404).json({ message: "Student not found!" });

    res.json({ message: "Deleted Successfully!" });

  } catch (error) {
    console.error("DELETE Error:", error);
    res.status(500).json({ message: "Delete failed" });
  }
});

// Server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🚀 Server Running at http://localhost:${PORT}`));
