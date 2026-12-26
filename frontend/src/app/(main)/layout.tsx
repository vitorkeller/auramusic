import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Sidebar } from "@/components/layout/Sidebar";
import { Player } from "@/components/player/Player";
import { FavoritesProvider } from "@/contexts/FavoritesContext";
import { PlayerProvider } from "@/contexts/PlayerContext";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <FavoritesProvider>
        <PlayerProvider>
          <div className="flex h-dvh w-full overflow-hidden bg-black/20">
            <a
              href="#content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[300] focus:rounded-full focus:bg-blue-600 focus:px-4 focus:py-2"
            >
              Pular para o conteúdo
            </a>
            <Sidebar />
            {/* no celular, sobra espaço para o player e a navegação */}
            <main
              id="content"
              tabIndex={-1}
              className="flex-1 min-w-0 overflow-y-auto relative pb-48 md:pb-32">
              {children}
            </main>
          </div>
          <Player />
        </PlayerProvider>
      </FavoritesProvider>
    </AuthGuard>
  );
}
