import jwt from "jsonwebtoken";
import WebSocket from "ws";
import db from "../db/database.js";
const clients = new Map();
function websocketHandler(wss) {
    wss.on("connection", (ws, req) => {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            ws.close(1008, "Authentication required");
            return;
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const userId = decoded.userId;
            db.get("SELECT * FROM users WHERE id = ?", [userId], (err, user) => {
                if (err || !user) {
                    ws.close(1008, "User not found");
                    return;
                }
                clients.set(userId, ws);
                console.log(`User ${user.username} connected`);
                ws.on("message", (data) => {
                    try {
                        const message = JSON.parse(data.toString());
                        handleMessage(userId, message);
                    }
                    catch (error) {
                        console.error("Error parsing message:", error);
                    }
                });
                ws.on("close", () => {
                    clients.delete(userId);
                    console.log(`User ${user.username} disconnected`);
                });
                ws.on("error", (error) => {
                    console.error("WebSocket error:", error);
                    clients.delete(userId);
                });
            });
        }
        catch (error) {
            console.error("JWT verification error:", error);
            ws.close(1008, "Invalid token");
        }
    });
}
function handleMessage(senderId, message) {
    switch (message.type) {
        case "text":
            if (!message.recipient || !message.content) {
                console.error("Missing recipient or content in text message");
                return;
            }
            const recipientWs = clients.get(message.recipient);
            if (recipientWs && recipientWs.readyState === WebSocket.OPEN) {
                recipientWs.send(JSON.stringify({
                    type: "text",
                    sender: senderId,
                    content: message.content,
                    timestamp: Date.now(),
                }));
            }
            else {
                // TODO: Add message to queue
                console.log(`Recipient ${message.recipient} not found or not connected`);
            }
            break;
        case "typing":
            if (!message.recipient) {
                console.error("Missing recipient");
                return;
            }
            const typingRecipientWs = clients.get(message.recipient);
            if (typingRecipientWs &&
                typingRecipientWs.readyState === WebSocket.OPEN) {
                typingRecipientWs.send(JSON.stringify({
                    type: "typing",
                    sender: senderId,
                }));
            }
            break;
        default:
            console.log("Unknown message type:", message.type);
    }
}
// Add a helper function to broadcast messages to all connected clients
export function broadcastMessage(message) {
    const messageString = JSON.stringify(message);
    clients.forEach((ws, userId) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
                type: "broadcast",
                content: messageString,
                timestamp: Date.now(),
            }));
        }
        else {
            // TODO: Add message to queue
            console.log(`User ${userId} not connected`);
        }
    });
}
export function isUserConnected(userId) {
    const ws = clients.get(userId);
    return ws !== undefined && ws.readyState === WebSocket.OPEN;
}
export function getConnectedUsers() {
    return Array.from(clients.keys());
}
export default websocketHandler;
//# sourceMappingURL=websocketHandler.js.map