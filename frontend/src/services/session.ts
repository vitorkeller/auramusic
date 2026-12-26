import type { User } from "@/types";

// Quem está logado, apenas em memória. O token fica no cookie httpOnly.
let current: User | null | undefined; // undefined: ainda não consultado
const listeners = new Set<() => void>();

export const session = {
  getUser: () => current,
  set(user: User | null) {
    current = user;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
