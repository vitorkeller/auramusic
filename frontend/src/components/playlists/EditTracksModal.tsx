"use client";

import { TrackPicker } from "@/components/playlists/TrackPicker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Track } from "@/types";

type Props = {
  open: boolean;
  songs: Track[];
  busyIds: number[];
  error: string;
  onToggle: (track: Track) => void;
  onClose: () => void;
};

export function EditTracksModal({
  open,
  songs,
  busyIds,
  error,
  onToggle,
  onClose,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogTitle>Editar músicas</DialogTitle>
        <DialogDescription>
          Marque ou desmarque; cada mudança é salva na hora.
        </DialogDescription>

        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}

        <TrackPicker
          selectedIds={songs.map((song) => song.id)}
          busyIds={busyIds}
          onToggle={onToggle}
        />

        <Button size="lg" onClick={onClose} className="shrink-0">
          Concluir
        </Button>
      </DialogContent>
    </Dialog>
  );
}
