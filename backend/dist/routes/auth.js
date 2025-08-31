import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { checkUserExists, createUser, findUserByUsername } from "../db/queries.js";
const router = express.Router();
// Signup endpoint
router.post("/signup", async (req, res) => {
    const { alias, username, password } = req.body;
    try {
        const usernameExists = await checkUserExists(username);
        if (usernameExists) {
            return res.status(400).json({ error: "Username already exists" });
        }
        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);
        const user = await createUser(alias, username, passwordHash);
        if (!user) {
            return res.status(500).json({ error: "Failed to create user" });
        }
        res.status(201).json({ message: "User created successfully" });
    }
    catch (error) {
        res.status(500).json({ error: "Server error" });
    }
});
// Login endpoint
router.post("/login", async (req, res) => {
    const { username, password } = req.body;
    const user = await findUserByUsername(username);
    if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
    }
    // Check password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
    }
    // Generate JWT
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
        expiresIn: "1h",
    });
    res.cookie('auth', token, { maxAge: 60 * 60 * 1000, httpOnly: true });
    res.json({
        user: {
            id: user.id,
            alias: user.alias,
            username: user.username,
        },
    });
});
export default router;
//# sourceMappingURL=auth.js.map