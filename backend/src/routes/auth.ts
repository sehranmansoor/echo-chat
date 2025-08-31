import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  checkUserExists,
  createUser,
  findUserByUsername,
} from "../db/queries.js";

const router = express.Router();

router.post("/signup", async (req, res) => {
  const { alias, username, password } = req.body;

  try {
    const usernameExists = await checkUserExists(username);
    if (usernameExists) {
			// REMOVE: debug log
      console.log("[WARN]: username already exists");
      return res.status(400).json({ error: "Username already exists" });
    }

    const user = await createUser(alias, username, password);
    if (!user) {
			// REMOVE: debug log
      console.log("[WARN]: failed to create user");
      return res.status(500).json({ error: "Failed to create user" });
    }

		// REMOVE: debug log
    console.log("[INFO]: user created successfully");
    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
		// REMOVE: debug log
    console.log("[ERROR]: server error");
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req, res) => {
	console.log("[INFO]: login request recived")
  const { username, password } = req.body;

  const user = await findUserByUsername(username);
  if (!user) {
		// REMOVE: debug log
    console.log("[WARN]: user does not exist");
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
		// REMOVE: debug log
    console.log("[WARN]: invalid password");
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET as string,
    {
      expiresIn: "1h",
    },
  );

  res.cookie("auth", token, { 
		maxAge: 60 * 60 * 1000,
		httpOnly: true,
		sameSite: "lax",
		secure: false,
		path: "/",
	});
  res.status(201).json({
    user: {
      id: user.id,
      alias: user.alias,
      username: user.username,
    },
  });
	console.log("[INFO]: user logged in")
});

export default router;
