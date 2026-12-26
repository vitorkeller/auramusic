import { Play } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description: ReactNode;
  artwork: ReactNode;
  artworkClassName: string;
  className: string;
  playButtonClassName: string;
  onPlay?: () => void;
};

/** Cabeçalho de uma coleção de músicas (playlist ou favoritos). */
export function CollectionHeader(props: Props) {
  return (
    <div
      className={`flex flex-col md:flex-row gap-4 md:gap-8 items-center md:items-end text-center md:text-left p-5 md:p-8 rounded-[40px] border border-white/5 backdrop-blur-md ${props.className}`}
    >
      <div
        className={`w-40 h-40 md:w-56 md:h-56 rounded-3xl shadow-2xl bg-gradient-to-br flex items-center justify-center flex-shrink-0 ${props.artworkClassName}`}
      >
        {props.artwork}
      </div>
      <div className="flex flex-col gap-2 md:gap-4 md:pb-2 w-full min-w-0">
        <span className="text-sm font-semibold text-white/70 uppercase tracking-widest">
          Playlist
        </span>
        <h1 className="text-3xl md:text-5xl lg:text-7xl font-black text-white tracking-tight break-words">
          {props.title}
        </h1>
        <p className="text-gray-400">{props.description}</p>
        <div className="flex items-center justify-center md:justify-start gap-4 mt-2">
          {props.onPlay && (
            <button
              type="button"
              title="Tocar tudo"
              aria-label="Tocar tudo"
              onClick={props.onPlay}
              className={`w-14 h-14 flex items-center justify-center rounded-full hover:scale-105 transition-transform ${props.playButtonClassName}`}
            >
              <Play size={24} className="fill-current ml-1" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
