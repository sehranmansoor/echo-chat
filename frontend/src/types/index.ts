export interface IUser {
  id: string;
  username: string;
  alias: string;
	online: boolean;
}

export interface IMessage {
  id: string;
  type: "text" | "typing" | "read-receipt";
  sender?: string;
  recipient?: string;
  content?: string;
  isTyping?: boolean;
  timestamp?: number;
}
