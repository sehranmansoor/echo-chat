import dotenv from "dotenv";
import express from "express";
import http, { IncomingMessage } from "http";
import { WebSocketServer } from "ws";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import websocketHandler from "./websockets/websocketHandler.js";
import authMiddleware from "./middleware/authMiddleware.js";
import { parseCookies } from "./utils";
import jwt from "jsonwebtoken";
import { findUserById } from "./db/queries.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface IncomingMessageWithUserID extends IncomingMessage {
  userID: string;
}

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({
  server,
  path: "/ws",
  verifyClient: (info, done) => {
    try {
      const token = parseCookies(info.req.headers.cookie || "")["auth"];
      if (!token) {
        done(false, 401, "Unauthorized");
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
        userId: string;
      };
      (info.req as IncomingMessageWithUserID).userID = decoded.userId;
    } catch (error) {
      done(false, 401, "Unauthorized");
    }
    done(true);
  },
});

const PORT = process.env.PORT || 8080;
const NODE_ENV = process.env.NODE_ENV || "development";

if (NODE_ENV === "development") {
  app.use(
    cors({
      origin: "http://localhost:5173",
      credentials: true,
    }),
  );
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.get("/userid", authMiddleware, (req, res) => {
  console.log("[INFO]: userid request recived");
  findUserById((req as any).userID)
    .then((user) => {
      res.status(201).json({
        alias: user?.alias,
        username: user?.username,
        id: user?.id,
      });
    })
    .catch((error) => {
      console.log("[ERROR]: userid error");
      res.status(500).json(error);
    });
  console.log("[INFO]: userid response sent");
});

app.get("/api/health", (_, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    websocket: "enabled",
  });
});

websocketHandler(wss);

if (NODE_ENV === "production") {
  const buildPath = path.join(__dirname, "../../frontend/dist");

  app.use(express.static(buildPath));

  app.get("/{*splat}", (_, res) => {
    res.sendFile(path.join(buildPath, "index.html"), (err) => {
      if (err) {
        console.error("Error serving React app:", err);
        res.status(500).send("Error loading application");
      }
    });
  });
}

app.use("/api/{*splat}", (_, res) => {
  res.status(404).json({ error: "API endpoint not found" });
});

server.listen(PORT, () => {
  console.log(`[INFO]: Echo Server running on port ${PORT}`);
});
