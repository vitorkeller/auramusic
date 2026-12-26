"use client";

import { useState } from "react";
import { api, endpoints } from "@/services/api";
import type { PlaylistDetail, Track } from "@/types";
import { useApi } from "./useApi";
import { usePlayer } from "@/contexts/PlayerContext";

/** Uma playlist e a edição das músicas dela. */
export function usePlaylist(id: string) {
  const { data, error, setData } = useApi<PlaylistDetail>(
    endpoints.playlist(id),
  );
  const [busyIds, setBusyIds] = useState<number[]>([]);
  const [actionError, setActionError] = useState("");
  const { removeTrack } = usePlayer();

  // A tela só muda depois que a API confirma
  const save = async (
    trackId: number,
    request: () => Promise<unknown>,
    update: (songs: Track[]) => Track[],
  ) => {
    setActionError("");
    setBusyIds((ids) => [...ids, trackId]); // bloqueia o clique duplo
    try {
      await request();
      setData((p) => ({ ...p, songs: update(p.songs) }));
    } catch (e) {
      setActionError((e as Error).message);
    } finally {
      setBusyIds((ids) => ids.filter((i) => i !== trackId));
    }
  };

  const remove = (track: Track) =>
    save(
      track.id,
      async () => {
        await api.removePlaylistTrack(Number(id), track.id);
        removeTrack(track.id); // só depois que a API confirma
      },
      (songs) => songs.filter((s) => s.id !== track.id),
    );

  const toggle = (track: Track) =>
    data?.songs.some((s) => s.id === track.id)
      ? remove(track)
      : save(
          track.id,
          () => api.addPlaylistTrack(Number(id), track.id),
          (songs) => [...songs, track], // entra no fim, como na API
        );

  return { playlist: data, error, busyIds, actionError, toggle, remove };
}
