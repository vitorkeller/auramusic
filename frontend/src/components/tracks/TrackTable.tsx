"use client";

import { Clock, Pause, Play, X } from "lucide-react";
import { Cover } from "@/components/ui/Cover";
import { LikeButton } from "@/components/ui/LikeButton";
import { useTrackStatus } from "@/hooks/useTrackStatus";
import type { Track } from "@/types";

const ACCENTS = {
  blue: { icon: "text-blue-500", title: "text-blue-400" },
  pink: { icon: "text-pink-500", title: "text-pink-400" },
};
// No celular ficam só título e favorito; o resto aparece a partir de md
const COLUMNS =
  "grid-cols-[1fr_auto] md:grid-cols-[auto_2fr_2fr_auto_auto] gap-2 md:gap-4 px-2 md:px-4";
// Com a coluna extra do botão de remover
const COLUMNS_REMOVABLE =
  "grid-cols-[1fr_auto_auto] md:grid-cols-[auto_2fr_2fr_auto_auto_auto] gap-2 md:gap-4 px-2 md:px-4";

type Accent = keyof typeof ACCENTS;

function TrackRow({
  track,
  queue,
  accent,
  onRemove,
  isBusy,
}: {
  track: Track;
  queue: Track[];
  accent: Accent;
  onRemove?: (track: Track) => void;
  isBusy?: boolean;
}) {
  const { isCurrent, isPlaying, play } = useTrackStatus(track, queue);
  const colors = ACCENTS[accent];

  return (
    <div
      onClick={play}
      className={`grid ${onRemove ? COLUMNS_REMOVABLE : COLUMNS} items-center py-3 rounded-2xl transition-colors group cursor-pointer ${isCurrent ? "bg-white/10" : "hover:bg-white/5"}`}
    >
      <div className="w-8 hidden md:flex items-center justify-center">
        {isPlaying ? (
          <Pause size={16} className={`${colors.icon} fill-current`} />
        ) : (
          <Play
            size={16}
            className={`fill-current group-hover:opacity-100 transition-opacity ${isCurrent ? `opacity-100 ${colors.icon}` : "opacity-0 text-white"}`}
          />
        )}
      </div>

      {/* sem onClick: Enter ou Espaço geram um clique que sobe até a linha */}
      <button
        type="button"
        aria-label={`${isPlaying ? "Pausar" : "Tocar"} ${track.title}, ${track.artist}`}
        className="flex items-center gap-3 md:gap-4 min-w-0 overflow-hidden text-left rounded-lg cursor-pointer focus-visible:-outline-offset-2"
      >
        <Cover
          cover={track.cover}
          className="w-10 h-10 rounded-lg flex-shrink-0"
        />
        <div className="truncate">
          <p
            className={`font-semibold truncate ${isCurrent ? colors.title : "text-white"}`}
          >
            {track.title}
          </p>
          <p className="text-xs text-gray-400 truncate">{track.artist}</p>
        </div>
      </button>

      <div className="hidden md:block text-sm text-gray-400 truncate">
        {track.album}
      </div>

      <div className="md:mr-8 w-5">
        <LikeButton
          track={track}
          className={(liked) =>
            `transition-colors ${liked ? "text-pink-500 hover:text-gray-400" : "text-gray-400 hover:text-white"}`
          }
        />
      </div>

      <div className="hidden md:block w-12 text-center text-sm text-gray-400">
        {track.duration}
      </div>

      {onRemove && (
        <button
          type="button"
          aria-label={`Remover ${track.title} da playlist`}
          title="Remover da playlist"
          disabled={isBusy}
          className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-40"
          onClick={(e) => {
            e.stopPropagation(); // não toca a música ao remover
            onRemove(track);
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function TrackTable({
  tracks,
  accent = "blue",
  onRemove,
  busyIds = [],
}: {
  tracks: Track[];
  accent?: Accent;
  onRemove?: (track: Track) => void;
  busyIds?: number[];
}) {
  return (
    <div className="flex flex-col w-full">
      <div
        className={`hidden md:grid ${onRemove ? COLUMNS_REMOVABLE : COLUMNS} py-2 border-b border-white/10 text-sm font-semibold text-gray-400 mb-4`}
      >
        <div className="w-8" />
        <div>Título</div>
        <div>Álbum</div>
        <div className="mr-8 w-5" />
        <div className="w-12 flex justify-center">
          <Clock size={16} aria-hidden />
          <span className="sr-only">Duração</span>
        </div>
        {onRemove && <div className="w-8" />}
      </div>

      <div className="flex flex-col gap-2">
        {tracks.map((track) => (
          <TrackRow
            key={track.id}
            track={track}
            queue={tracks}
            accent={accent}
            onRemove={onRemove}
            isBusy={busyIds.includes(track.id)}
          />
        ))}
      </div>
    </div>
  );
}
