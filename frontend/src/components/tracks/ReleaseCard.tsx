"use client";

import { Pause, Play } from "lucide-react";
import { Cover } from "@/components/ui/Cover";
import { LikeButton } from "@/components/ui/LikeButton";
import { useTrackStatus } from "@/hooks/useTrackStatus";
import type { Track } from "@/types";

export function ReleaseCard({
  track,
  queue,
}: {
  track: Track;
  queue: Track[];
}) {
  const { isCurrent, isPlaying, play } = useTrackStatus(track, queue);

  return (
    <div
      onClick={play}
      className={`backdrop-blur-md p-3 md:p-4 min-w-0 rounded-3xl transition-all cursor-pointer border flex flex-col group ${isCurrent ? "bg-white/10 border-blue-500/40" : "bg-white/5 border-transparent hover:bg-white/10 hover:border-white/10"}`}
    >
      <Cover
        cover={track.cover}
        className="aspect-square rounded-2xl mb-4 shadow-lg overflow-hidden relative"
      >
        <div
          className={`absolute inset-0 transition-colors ${isCurrent ? "bg-transparent" : "bg-black/20 group-hover:bg-transparent"}`}
        />

        <LikeButton
          track={track}
          size={16}
          className={(liked) =>
            `absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition-all z-20 hover:scale-110 ${liked ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"}`
          }
          iconClassName={(liked) =>
            liked ? "fill-pink-500 text-pink-500" : "text-white"
          }
        />

        <button
          type="button"
          title={isPlaying ? "Pausar" : "Tocar"}
          aria-label={`${isPlaying ? "Pausar" : "Tocar"} ${track.title}`}
          className={`absolute bottom-2 right-2 w-10 h-10 flex items-center justify-center rounded-full bg-blue-500 text-black shadow-xl transition-all z-10 ${isCurrent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0"}`}
        >
          {isPlaying ? (
            <Pause size={18} className="fill-current" />
          ) : (
            <Play size={18} className="fill-current ml-1" />
          )}
        </button>
      </Cover>
      <strong
        className={`block font-semibold text-sm truncate transition-colors ${isCurrent ? "text-blue-400" : "text-white group-hover:text-blue-400"}`}
      >
        {track.title}
      </strong>
      <span className="text-xs text-gray-400 block truncate mt-1">
        {track.artist}
      </span>
    </div>
  );
}
