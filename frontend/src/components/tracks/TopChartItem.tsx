"use client";

import { Pause } from "lucide-react";
import { Cover } from "@/components/ui/Cover";
import { LikeButton } from "@/components/ui/LikeButton";
import { useTrackStatus } from "@/hooks/useTrackStatus";
import type { Track } from "@/types";

export function TopChartItem({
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
      className={`p-4 rounded-xl flex items-center gap-4 cursor-pointer transition border border-white/5 group/card ${isCurrent ? "bg-white/10 border-blue-500/30" : "bg-[#121212] hover:bg-white/5"}`}
    >
      <Cover
        cover={track.cover}
        className="w-14 h-14 rounded-lg flex-shrink-0 border border-white/5 flex items-center justify-center"
      >
        {isPlaying && (
          <Pause
            size={20}
            className="text-white fill-current shadow-black drop-shadow-md"
          />
        )}
      </Cover>
      <button
        type="button"
        aria-label={`${isPlaying ? "Pausar" : "Tocar"} ${track.title}, ${track.artist}`}
        className="flex-1 min-w-0 truncate text-left rounded-lg cursor-pointer focus-visible:-outline-offset-2"
      >
        <span
          className={`block font-semibold truncate transition ${isCurrent ? "text-blue-400" : "text-white group-hover/card:text-blue-400"}`}
        >
          {track.title}
        </span>
        <span className="block text-sm text-gray-400 truncate">
          {track.artist}
        </span>
      </button>
      <LikeButton
        track={track}
        className={() =>
          "ml-auto w-10 h-10 rounded-full border border-white/10 flex items-center justify-center transition-all group/btn hover:bg-white/5"
        }
        iconClassName={(liked) =>
          `transition-all ${liked ? "fill-pink-500 text-pink-500 border-transparent" : "text-gray-400 group-hover/btn:text-white"}`
        }
      />
    </div>
  );
}
