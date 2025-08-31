import http from "http";
import WebSocket from "ws";
import db from "../db/database.js";
import { findUserById } from "../db/queries.js";

interface IUser {
  id: string;
  username: string;
  alias: string;
  password_hash: string;
}

interface IMessage {
  id: string;
  type: "text" | "typing" | "read-receipt";
  sender?: string;
  recipient?: string;
  content?: string;
  isTyping?: boolean;
  timestamp?: number;
}

interface IIncomingMessageWithUserID extends http.IncomingMessage {
  userID: string;
}

const clients = new Map<string, WebSocket>();

function websocketHandler(
  wss: WebSocket.Server<typeof WebSocket, typeof http.IncomingMessage>,
) {
  wss.on(
    "connection",
    async (ws: WebSocket, req: IIncomingMessageWithUserID) => {
      try {
        const userId = req.userID;
        console.log("[INFO]: request_", userId); // REMOVE: debug log

        const user = await findUserById(userId);
        if (!user) {
          ws.close(1008, "User not found");
          return;
        }

        clients.set(userId, ws);
        console.log("[INFO]: User Connected_", user.username); // REMOVE: debug log

        ws.on("message", (data: WebSocket.Data) => {
          try {
            const message = JSON.parse(data.toString()) as IMessage;
            console.log("[INFO]: message_", message); // REMOVE: debug log
            handleMessage(userId, message);
          } catch (error) {
            console.error("[ERROR]: Error parsing message_", error);
          }
        });

        ws.on("close", (code, reason) => {
          clients.delete(userId);
          console.log(
            "[INFO]: User Disconnected_",
            user.username,
            "(" + code + ": " + reason + ")",
          ); // REMOVE: debug log
        });

        ws.on("error", (error: Error) => {
          console.error("[ERROR]: WebSocket error_", error);
          clients.delete(userId);
        });
      } catch (error) {
        console.error("[ERROR]: JWT verification error_", error);
        ws.close(1008, "Invalid token");
      }
    },
  );
}

function handleMessage(senderId: string, message: IMessage) {
  switch (message.type) {
    case "text":
      if (!message.recipient || !message.content) {
        console.log("[INFO]: Missing recipient or content in text message"); // REMOVE: debug log
        return;
      }

      const recipientWs = clients.get(message.recipient);
      if (recipientWs && recipientWs.readyState === WebSocket.OPEN) {
        console.log(
          "[INFO]: Sending text message to recipient_",
          message.recipient,
        ); // REMOVE: debug log
        recipientWs.send(
          JSON.stringify({
            type: "text",
            sender: senderId,
            content: message.content,
            timestamp: Date.now(),
          }),
        );
      } else {
        // TODO: Add message to queue
        console.log(
          "[INFO]: Recipient not found or not connected_",
          message.recipient,
        ); // REMOVE: debug log
      }
      break;

    case "typing":
      if (!message.recipient) {
        console.log("[INFO]: Missing recipient_"); // REMOVE: debug log
        return;
      }

      const typingRecipientWs = clients.get(message.recipient);
      if (
        typingRecipientWs &&
        typingRecipientWs.readyState === WebSocket.OPEN
      ) {
        console.log(
          "[INFO]: Sending typing message to recipient_",
          message.recipient,
        ); // REMOVE: debug log
        typingRecipientWs.send(
          JSON.stringify({
            type: "typing",
            sender: senderId,
          }),
        );
      }
      break;
    case "read-receipt":
      if (!message.sender || !message.recipient) {
        console.log("[INFO]: Missing sender or recipient_"); // REMOVE: debug log
        return;
      }

      const readReceiptRecipientWs = clients.get(message.recipient);
      if (
        readReceiptRecipientWs &&
        readReceiptRecipientWs.readyState === WebSocket.OPEN
      ) {
        console.log(
          "[INFO]: Sending read-receipt message to recipient_",
          message.recipient,
        ); // REMOVE: debug log
        readReceiptRecipientWs.send(
          JSON.stringify({
            type: "read-receipt",
            sender: senderId,
            recipient: message.sender,
          }),
        );
      }
      break;
    default:
      console.log("[INFO]: Unknown message type_", message.type); // REMOVE: debug log
  }
}

export function broadcastMessage(message: IMessage) {
  const messageString = JSON.stringify(message);

  clients.forEach((ws, userId) => {
    if (ws.readyState === WebSocket.OPEN) {
      console.log("[INFO]: Sending broadcast message_", userId); // REMOVE: debug log
      ws.send(
        JSON.stringify({
          type: "broadcast",
          content: messageString,
          timestamp: Date.now(),
        }),
      );
    } else {
      // TODO: Add message to queue
      console.log("[INFO]: User not connected_", userId); // REMOVE: debug log
    }
  });
}

export function isUserConnected(userId: string): boolean {
  const ws = clients.get(userId);
  return ws !== undefined && ws.readyState === WebSocket.OPEN;
}

export function getConnectedUsers(): string[] {
  return Array.from(clients.keys());
}

export default websocketHandler;
