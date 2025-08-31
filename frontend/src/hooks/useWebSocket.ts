import { useState, useEffect, useCallback, useRef } from "react";
import { type IMessage } from "../types";
import { WS_URL } from "../config";

export const useWebSocket = () => {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const maxReconnectAttempts = 5;
  const reconnectAttempts = useRef(0);
  const reconnectDelay = useRef(1000);
  const [reconnect, setReconnect] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const messageHandler = useRef<(message: IMessage) => void>((message) => {
    console.log(message);
  });

  useEffect(() => {
    let websocket: WebSocket | null = new WebSocket(WS_URL);

    websocket.onopen = () => {
      setWs(websocket);
      setIsConnected(true);
      reconnectAttempts.current = 0;
      reconnectDelay.current = 1000;
    };

    websocket.onmessage = (event) => {
      try {
        const message: IMessage = JSON.parse(event.data);
        messageHandler.current(message);
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    websocket.onclose = (event) => {
      setIsConnected(false);
      setWs(null);

      if (
        reconnectAttempts.current < maxReconnectAttempts &&
        event.code !== 1008 &&
        event.code !== 1000
      ) {
        timeoutRef.current = setTimeout(() => {
          reconnectAttempts.current++;
          reconnectDelay.current *= 2;
          setReconnect((p) => !p);
        }, reconnectDelay.current);
      }
    };

    websocket.onerror = (error) => {
      console.error("[ERROR]: WebSocket error_", error);
    };

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [reconnect]);

  const sendMessage = useCallback(
    (message: IMessage): boolean => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
        return true;
      }
      return false;
    },
    [ws],
  );

  const onMessage = useCallback((handler: (message: IMessage) => void) => {
    messageHandler.current = handler;
  }, []);

  const disconnect = useCallback(() => {
    if (ws) {
      ws.close();
    }
  }, [ws]);

  return {
    sendMessage,
    onMessage,
    disconnect,
    isConnected,
  };
};
