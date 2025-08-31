export interface User {
  id: string;
  alias: string;
  username: string;
  password_hash: string;
}

export interface Message {
  id: string;
  type: "text" | "image" | "file";
  sender: string;
  recipient: string;
  content: string;
  timestamp: number;
  status: "sending" | "sent" | "delivered" | "read";
}

export interface AuthResponse {
  token: string;
  user: Omit<User, "password_hash">;
}
