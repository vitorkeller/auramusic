import type { ReactNode } from "react";

type Props = { cover: string | null; className?: string; children?: ReactNode };

// Usado quando a API não tem capa. Escrito aqui para o Tailwind gerar as classes
const FALLBACK = "from-gray-700 to-gray-900";

/** Capa que aceita uma URL de imagem ou classes de gradiente do Tailwind. */
export function Cover({ cover, className = "", children }: Props) {
  const isImage = cover?.startsWith("http");

  return (
    <div
      className={`bg-cover bg-center ${isImage ? "" : `bg-gradient-to-br ${cover ?? FALLBACK}`} ${className}`}
      // aspas: a URL pode ter parênteses
      style={isImage ? { backgroundImage: `url("${cover}")` } : undefined}
    >
      {children}
    </div>
  );
}
