"use client";

import { useEffect, useSyncExternalStore } from "react";
import { api } from "@/services/api";
import { session } from "@/services/session";

/** undefined: verificando; null: deslogado; User: logado. */
export function useSession() {
  const user = useSyncExternalStore(
    session.subscribe,
    session.getUser,
    () => undefined,
  );

  // Ao abrir o site, só a API sabe se o cookie ainda vale
  useEffect(() => {
    if (user !== undefined) return;
    api
      .me()
      .then(session.set)
      .catch(() => session.set(null));
  }, [user]);

  return user;
}
