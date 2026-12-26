"use client";

import { createContext, ReactNode, useContext } from "react";
import { useApi } from "@/hooks/useApi";
import { api, endpoints } from "@/services/api";
import type { Track } from "@/types";

type FavoritesContextData = {
  favorites: Track[];
  isLoading: boolean;
  isLiked: (id: Track["id"]) => boolean;
  toggleFavorite: (track: Track) => Promise<void>;
  forgetTrack: (id: Track["id"]) => void;
};

const FavoritesContext = createContext<FavoritesContextData | null>(null);

/** Uma única lista de favoritos, compartilhada por telas e player. */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, setData } = useApi<Track[]>(endpoints.favorites);
  const favorites = data ?? [];
  const isLiked = (id: Track["id"]) => favorites.some((t) => t.id === id);

  const toggleFavorite = async (track: Track) => {
    try {
      if (isLiked(track.id)) {
        await api.removeFavorite(track.id);
        setData((list) => list.filter((t) => t.id !== track.id));
      } else {
        await api.addFavorite(track.id);
        setData((list) => [...list, track]);
      }
    } catch (error) {
      console.error("Erro ao atualizar favorito", error);
    }
  };

  // Faixa apagada: o servidor já removeu o favorito, falta a cópia em memória
  const forgetTrack = (id: Track["id"]) =>
    setData((list) => list.filter((t) => t.id !== id));

  return (
    <FavoritesContext.Provider
      value={{ favorites, isLoading, isLiked, toggleFavorite, forgetTrack }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context)
    throw new Error("useFavorites precisa estar dentro de FavoritesProvider");
  return context;
}
