"use client";

import { ListPlus, Music2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { EditTracksModal } from "@/components/playlists/EditTracksModal";
import { CollectionHeader } from "@/components/tracks/CollectionHeader";
import { TrackTable } from "@/components/tracks/TrackTable";
import { Button } from "@/components/ui/button";
import { usePlayer } from "@/contexts/PlayerContext";
import { usePlaylist } from "@/hooks/usePlaylist";

export default function PlaylistPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { playTrack } = usePlayer();
  const { playlist, error, busyIds, actionError, toggle, remove } =
    usePlaylist(id);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (error) router.replace("/playlists");
  }, [error, router]);

  if (!playlist) return null;

  const { songs } = playlist;

  return (
    <>
      <Header />
      <div className="p-4 md:p-8 md:pb-32 flex flex-col gap-6 md:gap-8">
        <CollectionHeader
          title={playlist.title}
          description={
            <>
              Criada por <strong className="text-white">Você</strong> •{" "}
              {songs.length} músicas
            </>
          }
          artwork={<Music2 size={80} className="text-white/20" />}
          artworkClassName={playlist.color ?? ""}
          className="bg-white/5"
          playButtonClassName="bg-blue-500 text-black shadow-lg"
          onPlay={songs.length ? () => playTrack(songs[0], songs) : undefined}
        />

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setIsEditing(true)}
          className="self-start"
        >
          <ListPlus size={18} aria-hidden />
          Editar músicas
        </Button>

        {actionError && !isEditing && (
          <p role="alert" className="text-sm text-red-500">
            {actionError}
          </p>
        )}

        {songs.length ? (
          <TrackTable tracks={songs} onRemove={remove} busyIds={busyIds} />
        ) : (
          <p className="text-sm text-gray-400">
            Esta playlist ainda não tem músicas.
          </p>
        )}
      </div>

      <EditTracksModal
        open={isEditing}
        songs={songs}
        busyIds={busyIds}
        error={actionError}
        onToggle={toggle}
        onClose={() => setIsEditing(false)}
      />
    </>
  );
}
