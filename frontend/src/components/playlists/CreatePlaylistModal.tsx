"use client";

import { FormEvent, useState } from "react";
import { TrackPicker } from "@/components/playlists/TrackPicker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toggleItem } from "@/utils/toggleItem";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, trackIds: number[]) => Promise<void>;
};

export function CreatePlaylistModal({ open, onClose, onCreate }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogTitle>Nova Playlist</DialogTitle>
        <DialogDescription>Dê um nome e escolha as músicas.</DialogDescription>
        {/* só existe com o modal aberto: cada abertura começa do zero */}
        <CreatePlaylistForm onClose={onClose} onCreate={onCreate} />
      </DialogContent>
    </Dialog>
  );
}

function CreatePlaylistForm({ onClose, onCreate }: Omit<Props, "open">) {
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return setError("Digite um nome para a playlist");
    setError("");
    setIsSaving(true);
    try {
      await onCreate(name.trim(), selected);
      onClose();
    } catch (e) {
      console.error("Erro ao criar playlist", e);
      setError("Não foi possível criar a playlist. Tente novamente.");
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="playlist-name">Nome da Playlist</Label>
        <Input
          id="playlist-name"
          maxLength={60}
          placeholder="Ex: Hits de Verão"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-gray-400" aria-live="polite">
          Selecione as músicas ({selected.length})
        </p>
        <TrackPicker
          selectedIds={selected}
          onToggle={(track) => setSelected((ids) => toggleItem(ids, track.id))}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" loading={isSaving} className="shrink-0">
        Criar Playlist
      </Button>
    </form>
  );
}
