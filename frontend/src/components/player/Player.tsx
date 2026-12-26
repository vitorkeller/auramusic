"use client";

import {
  ListMusic,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Cover } from "@/components/ui/Cover";
import { LikeButton } from "@/components/ui/LikeButton";
import { usePlayer } from "@/contexts/PlayerContext";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { formatTime } from "@/utils/formatTime";
import { QueuePanel } from "./QueuePanel";
import { Slider } from "./Slider";

export function Player() {
  const { currentTrack, isPlaying, togglePlay, nextTrack, prevTrack } =
    usePlayer();
  const {
    audioRef,
    currentTime,
    progress,
    volume,
    setVolume,
    seek,
    handleTimeUpdate,
  } = useAudioPlayer(currentTrack?.file_url, isPlaying);
  const [isLooping, setIsLooping] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isQueueVisible, setIsQueueVisible] = useState(false);

  useEffect(() => {
    if (!isQueueVisible) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsQueueVisible(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [isQueueVisible]);

  // Sempre montado, para o leitor de tela perceber a troca de faixa
  const announcement = (
    <p className="sr-only" aria-live="polite">
      {currentTrack
        ? `Faixa atual: ${currentTrack.title}, ${currentTrack.artist}`
        : ""}
    </p>
  );

  if (!currentTrack) return announcement;

  // Aparecem em lugares diferentes no celular e no computador
  const shuffleButton = (
    <button
      title="Aleatório"
      aria-label="Aleatório"
      aria-pressed={isShuffle}
      onClick={() => setIsShuffle(!isShuffle)}
      className={`${isShuffle ? "text-blue-500" : "text-gray-500"} hover:text-white transition`}
    >
      <Shuffle size={18} />
    </button>
  );
  const repeatButton = (
    <button
      title="Repetir"
      aria-label="Repetir"
      aria-pressed={isLooping}
      onClick={() => setIsLooping(!isLooping)}
      className={`${isLooping ? "text-blue-500" : "text-gray-500"} hover:text-white transition`}
    >
      <Repeat size={18} />
    </button>
  );
  const queueButton = (
    <button
      title="Fila"
      aria-label="Fila de reprodução"
      aria-expanded={isQueueVisible}
      aria-controls="queue-panel"
      onClick={() => setIsQueueVisible(!isQueueVisible)}
      className={`transition-colors ${isQueueVisible ? "text-blue-500" : "text-gray-500 hover:text-white"}`}
    >
      <ListMusic size={20} />
    </button>
  );
  const progressSlider = (
    <Slider
      label="Progresso da música"
      value={progress}
      onChange={seek}
      className="flex-1 group"
      fillClassName="bg-blue-500 group-hover:bg-blue-400"
    />
  );

  return (
    <>
      {announcement}
      <audio
        ref={audioRef}
        src={currentTrack.file_url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => nextTrack(isShuffle)}
        loop={isLooping}
        preload="auto"
      />

      {isQueueVisible && <QueuePanel />}

      {/* no celular fica acima da navegação (bottom-16) */}
      <footer className="fixed inset-x-0 bottom-16 md:bottom-0 md:h-28 bg-[#121212]/95 backdrop-blur-2xl border-t border-white/5 px-3 py-3 md:p-0 md:flex md:items-center z-50 transition-all">
        <div className="hidden md:block w-24 shrink-0" />

        <div className="flex-1 flex items-center justify-between gap-3 md:px-6 lg:gap-0 lg:px-10">
          <div className="flex items-center gap-3 md:gap-5 flex-1 min-w-0 lg:flex-none lg:w-1/4">
            <Cover
              cover={currentTrack.cover}
              className="w-12 h-12 lg:w-16 lg:h-16 rounded-lg shadow-2xl shrink-0 border border-white/10 group cursor-pointer relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
            </Cover>

            <div className="flex flex-col min-w-0">
              <h4 className="text-white text-sm md:text-base font-bold truncate hover:text-blue-400 cursor-pointer transition-colors">
                {currentTrack.title}
              </h4>
              <p className="text-xs text-gray-400 truncate hover:underline cursor-pointer">
                {currentTrack.artist}
              </p>
            </div>

            <LikeButton
              track={currentTrack}
              size={20}
              className={(liked) =>
                `ml-auto md:ml-3 shrink-0 transition-colors ${liked ? "text-pink-500 hover:text-pink-400" : "text-gray-500 hover:text-pink-500"}`
              }
            />
          </div>

          <div className="flex flex-col items-center justify-center shrink-0 md:shrink md:w-1/2 md:max-w-xl">
            <div className="flex items-center gap-3 md:gap-7 md:mb-3">
              <div className="hidden md:flex">{shuffleButton}</div>
              <button
                title="Anterior"
                aria-label="Faixa anterior"
                onClick={prevTrack}
                className="text-gray-400 hover:text-white transition"
              >
                <SkipBack size={22} className="fill-current" />
              </button>
              <button
                title={isPlaying ? "Pausar" : "Tocar"}
                aria-label={isPlaying ? "Pausar" : "Tocar"}
                onClick={togglePlay}
                className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center bg-white rounded-full hover:scale-110 hover:bg-blue-500 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)] group"
              >
                {isPlaying ? (
                  <Pause
                    size={22}
                    className="text-black group-hover:text-white fill-current"
                  />
                ) : (
                  <Play
                    size={22}
                    className="text-black group-hover:text-white fill-current ml-1"
                  />
                )}
              </button>
              <button
                title="Próxima"
                aria-label="Próxima faixa"
                onClick={() => nextTrack(isShuffle)}
                className="text-gray-400 hover:text-white transition"
              >
                <SkipForward size={22} className="fill-current" />
              </button>
              <div className="hidden md:flex">{repeatButton}</div>
            </div>

            <div className="hidden md:flex items-center gap-4 w-full">
              <span className="text-xs text-gray-500 font-medium w-8 text-right">
                {formatTime(currentTime)}
              </span>
              {progressSlider}
              <span className="text-xs text-gray-500 font-medium w-8">
                {currentTrack.duration}
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center justify-end gap-5 lg:w-1/4">
            {queueButton}
            <div className="hidden lg:flex items-center gap-3 group">
              <Volume2
                size={20}
                className="text-gray-500 group-hover:text-white transition"
              />
              <Slider
                label="Volume"
                value={volume}
                onChange={setVolume}
                className="w-28"
                fillClassName="bg-gray-400 group-hover:bg-blue-500"
              />
            </div>
          </div>
        </div>

        {/* segunda linha do celular; o volume é o do próprio aparelho */}
        <div className="flex md:hidden items-center gap-4 mt-3">
          {shuffleButton}
          {progressSlider}
          {repeatButton}
          {queueButton}
        </div>
      </footer>
    </>
  );
}
