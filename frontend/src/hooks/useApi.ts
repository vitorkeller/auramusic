"use client";

import { useCallback, useEffect, useState } from "react";
import { http } from "@/services/http";

type State<T> = { path: string; data: T | null; error: Error | null };

/** Busca um recurso da API e expõe dados, carregamento e erro. */
export function useApi<T>(path: string) {
  const [state, setState] = useState<State<T>>({
    path: "",
    data: null,
    error: null,
  });

  useEffect(() => {
    let active = true; // ignora respostas que chegam depois de sair da tela
    http<T>(path)
      .then((data) => active && setState({ path, data, error: null }))
      .catch((error: Error) => {
        console.error(`Erro ao buscar ${path}`, error);
        if (active) setState({ path, data: null, error });
      });
    return () => {
      active = false;
    };
  }, [path]);

  const setData = useCallback((update: (current: T) => T) => {
    setState((s) => (s.data === null ? s : { ...s, data: update(s.data) }));
  }, []);

  const isLoading = state.path !== path;
  return {
    data: isLoading ? null : state.data,
    error: isLoading ? null : state.error,
    isLoading,
    setData,
  };
}
