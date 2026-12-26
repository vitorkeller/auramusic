"use client";

import { Heart } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { CollectionHeader } from "@/components/tracks/CollectionHeader";
import { TrackTable } from "@/components/tracks/TrackTable";
import { Loading } from "@/components/ui/Loading";
import { useFavorites } from "@/contexts/FavoritesContext";
import { usePlayer } from "@/contexts/PlayerContext";

export default function FavoritesPage() {
  const { favorites, isLoading } = useFavorites();
  const { playTrack } = usePlayer();

  if (isLoading) return <Loading />;

  return (
    <>
      <Header />
      <div className="p-4 md:p-8 md:pb-32 flex flex-col gap-6 md:gap-8">
        <CollectionHeader
          title="Heart"
          description={
            <>
              <strong className="text-white">{favorites.length} músicas</strong>{" "}
              curtidas
            </>
          }
          artwork={<Heart size={100} className="text-white fill-current" />}
          artworkClassName="from-pink-600 to-red-900"
          className="bg-gradient-to-t from-white/5 to-pink-500/10"
          playButtonClassName="bg-pink-500 text-white shadow-[0_0_20px_rgba(236,72,153,0.4)]"
          onPlay={
            favorites.length
              ? () => playTrack(favorites[0], favorites)
              : undefined
          }
        />
        <TrackTable tracks={favorites} accent="pink" />
        {favorites.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <Heart size={48} className="mx-auto mb-4 opacity-20" />
            <p>Você ainda não curtiu nenhuma música.</p>
          </div>
        )}
      </div>
    </>
  );
}
