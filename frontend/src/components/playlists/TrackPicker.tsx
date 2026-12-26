"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { Cover } from "@/components/ui/Cover";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/useApi";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { endpoints } from "@/services/api";
import type { Track, TrackPage } from "@/types";

const LIMIT = 100; // máximo aceito pela API

type Props = {
  selectedIds: number[];
  busyIds?: number[];
  onToggle: (track: Track) => void;
};

/** Lista de músicas com busca, em que cada linha marca ou desmarca. */
export function TrackPicker({ selectedIds, busyIds = [], onToggle }: Props) {
  const [term, setTerm] = useState("");
  const q = useDebouncedValue(term.trim());
  const { data, error } = useApi<TrackPage>(
    endpoints.tracks({ q, limit: LIMIT }),
  );

  return (
    <div className="flex flex-col gap-3">
      <Input
        type="search"
        aria-label="Buscar músicas, artistas ou álbuns"
        placeholder="Buscar músicas, artistas ou álbuns"
        maxLength={100}
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        className="py-3 md:text-sm shrink-0"
      />

      <div className="h-[35dvh] md:h-60 shrink-0 overflow-y-auto flex flex-col gap-2 pr-2">
        {error && <p className="text-sm text-red-500">{error.message}</p>}
        {!data && !error && (
          <p className="text-sm text-gray-400">Carregando...</p>
        )}
        {data?.total === 0 && (
          <p className="text-sm text-gray-400">Nenhuma música encontrada</p>
        )}

        {data?.items.map((track) => {
          const isSelected = selectedIds.includes(track.id);
          return (
            <button
              key={track.id}
              type="button"
              aria-pressed={isSelected}
              aria-disabled={busyIds.includes(track.id)}
              onClick={() => !busyIds.includes(track.id) && onToggle(track)}
              className={`flex items-center gap-4 p-3 rounded-2xl text-left transition-all border aria-disabled:opacity-50 focus-visible:-outline-offset-2 ${isSelected ? "bg-blue-600/20 border-blue-500" : "bg-white/5 border-transparent hover:bg-white/10"}`}
            >
              <Cover
                cover={track.cover}
                className="w-10 h-10 rounded-lg flex-shrink-0"
              />
              <span className="flex-1 min-w-0">
                <span className="block truncate text-white text-sm font-bold">
                  {track.title}
                </span>
                <span className="block truncate text-xs text-gray-400">
                  {track.artist}
                </span>
              </span>
              {isSelected ? (
                <Check size={18} className="text-blue-500" aria-hidden />
              ) : (
                <Plus size={18} className="text-gray-400" aria-hidden />
              )}
            </button>
          );
        })}

        {data && data.total > LIMIT && (
          <p className="text-xs text-gray-400">
            Mostrando {LIMIT} de {data.total}. Refine a busca para ver outras.
          </p>
        )}
      </div>
    </div>
  );
}
