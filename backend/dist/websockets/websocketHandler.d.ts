import http from "http";
import WebSocket from "ws";
interface WebSocketMessage {
    type: string;
    recipient?: string;
    content?: string;
}
declare function websocketHandler(wss: WebSocket.Server<typeof WebSocket, typeof http.IncomingMessage>): void;
export declare function broadcastMessage(message: WebSocketMessage): void;
export declare function isUserConnected(userId: string): boolean;
export declare function getConnectedUsers(): string[];
export default websocketHandler;
//# sourceMappingURL=websocketHandler.d.ts.map