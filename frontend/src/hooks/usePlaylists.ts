"use client";

import { api, endpoints } from "@/services/api";
import type { PlaylistSummary } from "@/types";
import { useApi } from "./useApi";

const COLORS = [
  "from-blue-600 to-indigo-900",
  "from-rose-500 to-red-900",
  "from-emerald-500 to-teal-800",
];

export function usePlaylists() {
  const { data, isLoading, setData } = useApi<PlaylistSummary[]>(
    endpoints.playlists,
  );

  const create = async (name: string, tracks: number[]) => {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const { id } = await api.createPlaylist({ name, color, tracks });
    setData((list) => [
      { id, title: name, color, tracks: tracks.length },
      ...list,
    ]);
  };

  const remove = async (ids: number[]) => {
    await Promise.all(ids.map(api.deletePlaylist));
    setData((list) => list.filter((p) => !ids.includes(p.id)));
  };

  return { playlists: data ?? [], isLoading, create, remove };
}
