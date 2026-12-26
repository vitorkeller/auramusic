"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Cover } from "@/components/ui/Cover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFavorites } from "@/contexts/FavoritesContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useApi } from "@/hooks/useApi";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSession } from "@/hooks/useSession";
import { api, endpoints } from "@/services/api";
import type { Track, TrackPage } from "@/types";

// Componente separado: a busca só acontece para quem é ADMIN
function DeleteTrack() {
  const { purgeTrack } = usePlayer();
  const { forgetTrack } = useFavorites();
  const [term, setTerm] = useState("");
  const q = useDebouncedValue(term.trim());
  const { data, error, isLoading, setData } = useApi<TrackPage>(
    endpoints.tracks({ q }),
  );
  const [selected, setSelected] = useState<Track | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedback, setFeedback] = useState({ success: "", error: "" });

  const select = (track: Track) => {
    setSelected(track);
    setFeedback({ success: "", error: "" });
  };

  const remove = async () => {
    if (!selected) return;
    setIsDeleting(true);
    try {
      const { warnings } = await api.deleteTrack(selected.id);
      // Primeiro o player e os favoritos, depois a listagem
      purgeTrack(selected.id);
      forgetTrack(selected.id);
      setData((page) => ({
        items: page.items.filter((t) => t.id !== selected.id),
        total: page.total - 1,
      }));
      setFeedback({
        success: [`"${selected.title}" foi removida.`, ...warnings].join(" "),
        error: "",
      });
      setSelected(null);
    } catch (e) {
      setFeedback({ success: "", error: (e as Error).message });
    }
    setIsDeleting(false);
    setIsConfirming(false);
  };

  return (
    <div className="px-4 pt-10 pb-8 md:px-8 md:pt-14 md:pb-32 max-w-xl mx-auto flex flex-col gap-6">
      <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
        Remover música
      </h1>

      <div className="flex flex-col gap-2">
        <Label htmlFor="search">Buscar por título, artista ou álbum</Label>
        <Input
          id="search"
          type="search"
          maxLength={100}
          value={term}
          onChange={(e) => {
            setTerm(e.target.value);
            setSelected(null);
          }}
        />
      </div>

      <div role="status" className="text-sm text-green-400 empty:hidden">
        {feedback.success}
      </div>
      {feedback.error && (
        <p role="alert" className="text-sm text-red-500">
          {feedback.error}
        </p>
      )}

      {isLoading && <p className="text-gray-400">Carregando...</p>}
      {error && <p className="text-red-500">{error.message}</p>}
      {data?.items.length === 0 && (
        <p className="text-gray-400">Nenhuma música encontrada.</p>
      )}

      {data && data.items.length > 0 && (
        <ul className="flex flex-col gap-1 max-h-72 overflow-y-auto">
          {data.items.map((track) => (
            <li key={track.id}>
              <Button
                variant={selected?.id === track.id ? "default" : "secondary"}
                aria-pressed={selected?.id === track.id}
                onClick={() => select(track)}
                className="w-full justify-start"
              >
                <span className="truncate">
                  {track.title} · {track.artist}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      )}
      {data && data.total > data.items.length && (
        <p className="text-sm text-gray-400">
          Mostrando {data.items.length} de {data.total}. Refine a busca.
        </p>
      )}

      {selected && (
        <section
          aria-label="Música selecionada"
          className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-4"
        >
          <div className="flex items-center gap-4">
            <Cover
              cover={selected.cover}
              className="w-20 h-20 shrink-0 rounded-2xl"
            />
            <div className="min-w-0">
              <p className="font-bold text-white truncate">{selected.title}</p>
              <p className="text-gray-400 truncate">{selected.artist}</p>
              <p className="text-sm text-gray-500 truncate">{selected.album}</p>
            </div>
          </div>
          <Button
            variant="destructive"
            size="lg"
            onClick={() => setIsConfirming(true)}
          >
            Excluir música
          </Button>
        </section>
      )}

      <Dialog
        open={isConfirming}
        onOpenChange={(open) => !isDeleting && setIsConfirming(open)}
      >
        <DialogContent>
          <DialogTitle>Excluir música?</DialogTitle>
          <DialogDescription>
            &quot;{selected?.title}&quot; será apagada para todos os usuários,
            inclusive de playlists e favoritos. Não há como desfazer.
          </DialogDescription>
          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              disabled={isDeleting}
              onClick={() => setIsConfirming(false)}
            >
              Cancelar
            </Button>
            <Button variant="destructive" loading={isDeleting} onClick={remove}>
              {isDeleting ? "Excluindo..." : "Excluir"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function DeleteTrackPage() {
  const user = useSession();
  if (user?.role !== "ADMIN")
    return <p className="p-8 text-gray-400">Apenas administradores.</p>;
  return <DeleteTrack />;
}
