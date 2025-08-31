import { create } from "zustand";

interface IWebSocketStore {
  selectedChat: [string, string] | null;
  typingUsers: string[];
  addTypingUser: (userid: string) => void;
  removeTypingUser: (userid: string) => void;
  selectChat: (userid: string, alias: string) => void;
}

const useChatStore = create<IWebSocketStore>((set) => {
  return {
    selectedChat: null,
    typingUsers: [],
    selectChat: (userid: string, alias: string) => {
      set({ selectedChat: [userid, alias]});
    },
    addTypingUser: (userID: string) => {
      set((state) => {
        const updated = state.typingUsers.filter((userid) => userid !== userID);
        return {
          typingUsers: [...updated, userID],
        };
      });
    },
    removeTypingUser: (userID: string) => {
      set((state) => {
        const updated = state.typingUsers.filter((userid) => userid !== userID);
        return {
          typingUsers: [...updated],
        };
      });
    },
  };
});

export default useChatStore;
