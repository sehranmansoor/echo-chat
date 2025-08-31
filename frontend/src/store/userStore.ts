import { create } from "zustand";
import type { IUser } from "../types";

interface IUserStore {
  user: IUser | null;
  isLoading: boolean;
  error: string;
	setIsLoading: (isLoading: boolean) => void;
	setError: (error: string) => void;
	setUser: (user: IUser) => void;
}

export const useUserStore = create<IUserStore>((set) => ({
  user: null,
  isLoading: false,
  error: "",
	setIsLoading: (isLoading: boolean) => {
		set({ isLoading });
	},
	setUser: (user: IUser) => {
		set({ user });
	},
	setError: (error: string) => {
		set({ error });
	},
}));
