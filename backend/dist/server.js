import dotenv from "dotenv";
import express from "express";
import http from "http";
import { WebSocketServer } from "ws";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import websocketHandler from "./websockets/websocketHandler.js";
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const PORT = process.env.PORT || 8080;
const NODE_ENV = process.env.NODE_ENV || "development";
if (NODE_ENV === "development") {
    app.use(cors({
        origin: "http://localhost:3000",
        credentials: true,
    }));
}
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.get("/api/health", (_, res) => {
    res.json({
        status: "OK",
        timestamp: new Date().toISOString(),
        websocket: "enabled",
    });
});
websocketHandler(wss);
if (NODE_ENV === "production") {
    const buildPath = path.join(__dirname, "../frontend/build");
    app.use(express.static(buildPath));
    app.get("*", (_, res) => {
        res.sendFile(path.join(buildPath, "index.html"), (err) => {
            if (err) {
                console.error("Error serving React app:", err);
                res.status(500).send("Error loading application");
            }
        });
    });
}
else {
    app.get("/", (_, res) => {
        res.json({
            message: "Echo API Server",
            mode: "development",
            version: "1.0.0",
            endpoints: {
                auth: "/api/auth",
                users: "/api/users",
                health: "/api/health",
                //websocket: `ws://localhost:${PORT}`,
            },
            react: "Run React dev server separately on port 3000",
        });
    });
}
app.use("/api/*", (_, res) => {
    res.status(404).json({ error: "API endpoint not found" });
});
server.listen(PORT, () => {
    console.log(`🚀 Echo Server running on port ${PORT}`);
    console.log(`📱 Mode: ${NODE_ENV}`);
    console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
    if (NODE_ENV === "development") {
        console.log(`🔗 API: http://localhost:${PORT}/api`);
        console.log(`⚛️  React: http://localhost:3000 (run separately)`);
    }
    else {
        console.log(`🌐 App: http://localhost:${PORT}`);
    }
});
//# sourceMappingURL=server.js.map