// server.js
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = "your_secret_key"; // 🔑 replace with env variable in production

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose
  .connect("mongodb://127.0.0.1:27017/leafup_db", { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// User Schema
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, minlength: 3 },
    email: { type: String, required: true, unique: true, match: /.+\@.+\..+/ },
    password: { type: String, required: true, minlength: 6 },
  
    // New fields
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    gradeLevel: { type: String, required: true }, // e.g., "10th Grade" or "College"
    schoolName: { type: String, required: true },
    age: { type: Number, required: true, min: 5 }, // adjust min age if needed
    parentGuardianEmail: { type: String, required: true, match: /.+\@.+\..+/ },
  });
  

const User = mongoose.model("User", userSchema);

// --- Routes ---

// Register
app.post("/register", async (req, res) => {
    try {
      const {
        username,
        email,
        password,
        firstName,
        lastName,
        gradeLevel,
        schoolName,
        age,
        parentGuardianEmail,
      } = req.body;
  
      // Basic validation
      if (
        !username ||
        !email ||
        !password ||
        !firstName ||
        !lastName ||
        !gradeLevel ||
        !schoolName ||
        !age ||
        !parentGuardianEmail
      ) {
        return res.status(400).json({ error: "All fields are required" });
      }
  
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser)
        return res.status(400).json({ error: "User with this email already exists" });
  
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
  
      const newUser = new User({
        username,
        email,
        password: hashedPassword,
        firstName,
        lastName,
        gradeLevel,
        schoolName,
        age,
        parentGuardianEmail,
      });
  
      await newUser.save();
  
      res.status(201).json({ message: "✅ User registered successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "❌ Server error" });
    }
  });

// Test endpoint
app.get("/", (req, res) => {
  res.send("🚀 Server is up and running!");
});

// Login
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    // JWT Token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });

    res.json({ message: "Login successful", token });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Protected Route Example
app.get("/profile", async (req, res) => {
  try {
    const token = req.headers["authorization"];
    if (!token) return res.status(401).json({ error: "Access denied. No token provided." });

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    res.json(user);
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});

// Start server
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
