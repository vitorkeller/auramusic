"use client";

import { useEffect, useRef, useState } from "react";

/** Liga o estado da interface ao elemento <audio>. */
export function useAudioPlayer(src: string | undefined, isPlaying: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(66);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch((error) => console.log("Erro ao reproduzir:", error));
    } else {
      audio.pause();
    }
  }, [isPlaying, src]);

  // Depende de src: o <audio> só existe depois que há uma música
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume, src]);

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setCurrentTime(audio.currentTime);
    if (audio.duration) setProgress((audio.currentTime / audio.duration) * 100);
  };

  const seek = (percent: number) => {
    setProgress(percent);
    const audio = audioRef.current;
    if (!audio?.duration) return;
    audio.currentTime = (percent / 100) * audio.duration;
    setCurrentTime(audio.currentTime);
  };

  return {
    audioRef,
    currentTime,
    progress,
    volume,
    setVolume,
    seek,
    handleTimeUpdate,
  };
}
