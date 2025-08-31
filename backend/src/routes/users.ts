import express from "express";
import { createUser, deleteUser, findUserById, findAllUsers, updateUser } from "../db/queries.js";

const router = express.Router();

router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const user = await findUserById(id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/", async (_, res) => {
  try {
    const users = await findAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", async (req, res) => {
  const { alias, username, password } = req.body;

  try {
    const user = await createUser(alias, username, password);
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { alias, username, password } = req.body;

  try {
		const user = await updateUser(id, alias, username, password);
		
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}
		
		res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
		const user = await deleteUser(id);
		
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}
		
		res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
