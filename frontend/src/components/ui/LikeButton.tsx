"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/contexts/FavoritesContext";
import type { Track } from "@/types";

type Props = {
  track: Track;
  size?: number;
  className?: (liked: boolean) => string;
  iconClassName?: (liked: boolean) => string;
};

export function LikeButton({
  track,
  size = 18,
  className = () => "",
  iconClassName = (liked) => (liked ? "fill-current" : ""),
}: Props) {
  const { isLiked, toggleFavorite } = useFavorites();
  const liked = isLiked(track.id);

  return (
    <button
      type="button"
      aria-label={`Favoritar ${track.title}`}
      aria-pressed={liked}
      title={liked ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      className={className(liked)}
      onClick={(event) => {
        event.stopPropagation(); // não dispara o clique da linha ou do cartão
        toggleFavorite(track);
      }}
    >
      <Heart size={size} className={iconClassName(liked)} />
    </button>
  );
}
