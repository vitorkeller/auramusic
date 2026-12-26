"use client";

import { Pause, Play } from "lucide-react";
import { Cover } from "@/components/ui/Cover";
import { usePlayer } from "@/contexts/PlayerContext";

export function QueuePanel() {
  const { queue, currentTrack, isPlaying, playTrack } = usePlayer();

  return (
    <section
      id="queue-panel"
      aria-label="Fila de reprodução"
      className="fixed bottom-44 inset-x-4 max-h-[45dvh] md:inset-x-auto md:bottom-32 md:right-8 md:w-80 md:max-h-[400px] bg-[#1a1a1a]/95 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 shadow-2xl flex flex-col gap-4 z-40 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-white font-bold text-lg tracking-tight">
          Fila de Reprodução
        </h3>
        <span className="text-xs font-semibold text-gray-500 bg-white/5 px-2 py-1 rounded-full">
          {queue.length}
        </span>
      </div>

      <div className="flex flex-col gap-2 overflow-y-auto pr-2">
        {queue.map((track) => {
          const isCurrent = currentTrack?.id === track.id;

          return (
            <button
              type="button"
              aria-current={isCurrent ? "true" : undefined}
              key={track.id}
              onClick={() => playTrack(track, queue)}
              className={`flex shrink-0 items-center gap-3 p-2 rounded-xl text-left focus-visible:-outline-offset-2 cursor-pointer transition-colors group ${isCurrent ? "bg-white/10" : "hover:bg-white/5"}`}
            >
              <Cover
                cover={track.cover}
                className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center"
              >
                {isCurrent && isPlaying ? (
                  <Pause
                    size={14}
                    className="text-white fill-current shadow-md"
                  />
                ) : (
                  <Play
                    size={14}
                    className={`text-white fill-current ml-0.5 shadow-md transition-opacity ${isCurrent ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                  />
                )}
              </Cover>
              <div className="flex flex-col flex-1 truncate">
                <span
                  className={`text-sm font-semibold truncate transition-colors ${isCurrent ? "text-blue-400" : "text-white group-hover:text-blue-400"}`}
                >
                  {track.title}
                </span>
                <span className="text-xs text-gray-400 truncate">
                  {track.artist}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
