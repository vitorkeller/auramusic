"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { CreatePlaylistModal } from "@/components/playlists/CreatePlaylistModal";
import { PlaylistCard } from "@/components/playlists/PlaylistCard";
import { Button } from "@/components/ui/button";
import { usePlaylists } from "@/hooks/usePlaylists";
import { toggleItem } from "@/utils/toggleItem";

export default function PlaylistsPage() {
  const { playlists, isLoading, create, remove } = usePlaylists();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  // null: modo normal; lista: modo de exclusão
  const [toDelete, setToDelete] = useState<number[] | null>(null);

  const confirmDeletion = async () => {
    if (!toDelete?.length) return setToDelete(null);
    if (
      !confirm(`Tem certeza que deseja excluir ${toDelete.length} playlist(s)?`)
    )
      return;
    setIsDeleting(true);
    try {
      await remove(toDelete);
      setToDelete(null);
    } catch (error) {
      console.error("Erro ao apagar playlists", error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) return null;

  return (
    <>
      <Header />
      <div className="p-4 md:p-8 md:pb-32 flex flex-col gap-6 md:gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-4xl font-bold text-white tracking-tight">
              Minhas Playlists
            </h1>
            <p className="text-gray-400 mt-2">
              Você tem {playlists.length} playlists criadas.
            </p>
          </div>

          <div className="flex items-center gap-4">
            {toDelete ? (
              <>
                <Button
                  variant="secondary"
                  disabled={isDeleting}
                  onClick={() => setToDelete(null)}
                >
                  Cancelar
                </Button>
                <Button
                  variant="destructive"
                  loading={isDeleting}
                  disabled={!toDelete.length}
                  onClick={confirmDeletion}
                >
                  Apagar ({toDelete.length})
                </Button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setToDelete([])}
                  title="Selecionar para apagar"
                  aria-label="Selecionar para apagar"
                  className="w-12 h-12 flex items-center justify-center bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-full transition-all"
                >
                  <Trash2 size={20} />
                </button>
                <Button
                  onClick={() => setIsModalOpen(true)}
                  className="shadow-lg shadow-blue-600/20"
                >
                  <Plus size={20} aria-hidden /> Nova Playlist
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-6">
          {playlists.map((playlist) => (
            <PlaylistCard
              key={playlist.id}
              playlist={playlist}
              selecting={toDelete !== null}
              selected={toDelete?.includes(playlist.id) ?? false}
              onSelect={() =>
                setToDelete((ids) => toggleItem(ids ?? [], playlist.id))
              }
            />
          ))}
        </div>
      </div>

      <CreatePlaylistModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={create}
      />
    </>
  );
}
