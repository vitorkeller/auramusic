"use client";

import { createContext, ReactNode, useContext, useRef, useState } from "react";
import type { Track } from "@/types";

type PlayerContextData = {
  currentTrack: Track | null;
  isPlaying: boolean;
  queue: Track[];
  playTrack: (track: Track, queue: Track[]) => void;
  togglePlay: () => void;
  nextTrack: (shuffle?: boolean) => void;
  prevTrack: () => void;
  removeTrack: (trackId: Track["id"]) => void;
  purgeTrack: (trackId: Track["id"]) => void;
};

const PlayerContext = createContext<PlayerContextData | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState<Track[]>([]);
  // Espelha currentTrack para quem chama depois de um await (valor sempre atual)
  const currentIdRef = useRef<Track["id"] | null>(null);

  const start = (track: Track) => {
    currentIdRef.current = track.id;
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const playTrack = (track: Track, newQueue: Track[]) => {
    setQueue(newQueue);
    start(track);
  };

  const togglePlay = () => {
    if (currentTrack) setIsPlaying((playing) => !playing);
  };

  // Avança ou volta na fila, dando a volta nas pontas
  const step = (offset: number) => {
    if (!queue.length || !currentTrack) return;
    const index = queue.findIndex((t) => t.id === currentTrack.id);
    start(queue[(index + offset + queue.length) % queue.length]);
  };

  const nextTrack = (shuffle = false) => {
    if (shuffle && queue.length)
      start(queue[Math.floor(Math.random() * queue.length)]);
    else step(1);
  };

  const prevTrack = () => step(-1);

  // Se for a faixa atual, para o player e a tira da fila
  const removeTrack = (trackId: Track["id"]) => {
    if (currentIdRef.current !== trackId) return;
    currentIdRef.current = null;
    setCurrentTrack(null); // o Player some junto com o <audio>
    setIsPlaying(false);
    setQueue((tracks) => tracks.filter((t) => t.id !== trackId));
  };

  // A faixa foi apagada do sistema: sai da fila mesmo sem estar tocando
  const purgeTrack = (trackId: Track["id"]) => {
    removeTrack(trackId);
    setQueue((tracks) => tracks.filter((t) => t.id !== trackId));
  };

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        queue,
        playTrack,
        togglePlay,
        nextTrack,
        prevTrack,
        removeTrack,
        purgeTrack,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context)
    throw new Error("usePlayer precisa estar dentro de PlayerProvider");
  return context;
}
