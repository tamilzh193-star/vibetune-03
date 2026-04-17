const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

const PORT = 4001;
const JWT_SECRET = "SECRET"; // ⚠️ later move to .env

// ✅ MongoDB connection with error handling
mongoose.connect("mongodb://mongo:27017/userdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected (user-service)"))
.catch(err => console.error("❌ MongoDB error:", err));

// ✅ Schema
const User = mongoose.model("User", {
  username: String,
  email: String,
  password: String,
  followers: [String],
  following: [String]
});

// ✅ REGISTER
app.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!password || !email) {
      return res.status(400).json({ error: "Email & password required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      email,
      password: hashed
    });

    res.json(user);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ LOGIN
app.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const valid = await bcrypt.compare(req.body.password, user.password);

    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id }, JWT_SECRET, {
      expiresIn: "1d"
    });

    res.json({ token });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ FOLLOW
app.post("/follow/:id", async (req, res) => {
  try {
    const user = await User.findById(req.body.userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!user.following.includes(req.params.id)) {
      user.following.push(req.params.id);
      await user.save();
    }

    res.json({ message: "Followed" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get all users
app.get("/", async (req, res) => {
  try {
    const users = await User.find({}, "-password"); // hide passwords
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`👤 User Service running on port ${PORT}`);
});