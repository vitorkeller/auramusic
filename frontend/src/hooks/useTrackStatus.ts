"use client";

import { usePlayer } from "@/contexts/PlayerContext";
import type { Track } from "@/types";

/** Diz se a música é a atual e o que um clique nela deve fazer. */
export function useTrackStatus(track: Track, queue: Track[]) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const isCurrent = currentTrack?.id === track.id;

  return {
    isCurrent,
    isPlaying: isCurrent && isPlaying,
    play: () => (isCurrent ? togglePlay() : playTrack(track, queue)),
  };
}
