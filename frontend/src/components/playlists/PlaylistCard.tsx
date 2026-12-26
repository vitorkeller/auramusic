import { Check, Music2, Play } from "lucide-react";
import Link from "next/link";
import type { PlaylistSummary } from "@/types";

type Props = {
  playlist: PlaylistSummary;
  selecting: boolean;
  selected: boolean;
  onSelect: () => void;
};

export function PlaylistCard({
  playlist,
  selecting,
  selected,
  onSelect,
}: Props) {
  const content = (
    <div
      className={`bg-white/5 backdrop-blur-md p-3 md:p-5 min-w-0 rounded-[32px] border transition-all h-full relative flex flex-col group ${selected ? "border-red-500 bg-red-500/10" : "border-white/5 hover:bg-white/10"}`}
    >
      {selecting && (
        <div
          aria-hidden
          className={`absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center z-20 transition-all ${selected ? "bg-red-500 border-red-500" : "border-white/30 bg-black/40"}`}
        >
          {selected && <Check size={14} className="text-white" />}
        </div>
      )}
      <div
        aria-hidden
        className={`aspect-square rounded-2xl mb-4 relative overflow-hidden bg-gradient-to-br ${playlist.color} flex items-center justify-center ${selected ? "opacity-50" : ""}`}
      >
        <Music2 size={48} className="text-white/20" />
        {!selecting && (
          <div className="absolute bottom-3 right-3 w-10 h-10 flex items-center justify-center rounded-full bg-blue-500 text-black opacity-0 group-hover:opacity-100 shadow-2xl transition-all translate-y-4 group-hover:translate-y-0">
            <Play size={18} className="fill-current ml-1" />
          </div>
        )}
      </div>
      <h2 className="text-white font-bold truncate mt-auto">
        {playlist.title}
      </h2>
      <p className="text-xs text-gray-500">{playlist.tracks} músicas</p>
    </div>
  );

  // Na seleção, um botão transparente cobre o cartão (mouse e teclado)
  return selecting ? (
    <div className="min-w-0 relative">
      {content}
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`Selecionar ${playlist.title} para apagar`}
        onClick={onSelect}
        className="absolute inset-0 rounded-[32px] cursor-pointer z-30"
      />
    </div>
  ) : (
    <Link className="min-w-0 rounded-[32px]" href={`/playlists/${playlist.id}`}>
      {content}
    </Link>
  );
}
