"use client";

import {
  Heart,
  Home,
  Library,
  LogOut,
  Plus,
  Trash2,
  UserCircle2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useSession } from "@/hooks/useSession";
import { api } from "@/services/api";
import { session } from "@/services/session";

// Celular: os grupos "somem" (contents) e todos os itens se distribuem na mesma linha.
// A partir de md: os dois blocos da barra lateral
const groupClass =
  "max-md:contents md:flex md:items-center md:justify-around md:flex-col md:gap-3 md:py-4 md:px-2 md:bg-[#121212]/80 md:backdrop-blur-xl md:border md:border-white/5 md:rounded-[40px] md:shadow-2xl";
const itemClass =
  "w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 aspect-square shrink-0 flex items-center justify-center rounded-full transition-all duration-300";
const idleClass = "text-gray-400 hover:text-white hover:bg-white/5";

type NavItemProps = { href: string; icon: ReactNode; label: string };

function NavItem({ href, icon, label }: NavItemProps) {
  const active = usePathname() === href;
  const state = active
    ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]"
    : idleClass;

  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      title={label}
      className={`${itemClass} ${state}`}
    >
      {icon}
    </Link>
  );
}

// O cookie é httpOnly: só a API consegue apagá-lo
async function logout() {
  try {
    await api.logout();
    session.set(null); // o AuthGuard leva para /login
  } catch {
    alert("Não foi possível sair. Tente novamente.");
  }
}

export function Sidebar() {
  const user = useSession();

  return (
    <aside className="fixed inset-x-0 bottom-0 h-16 flex items-center bg-[#121212]/95 backdrop-blur-xl border-t border-white/5 z-50 max-md:overflow-hidden md:static md:w-24 md:h-full md:shrink-0 md:flex-col md:pt-8 md:pb-10 md:bg-transparent md:backdrop-blur-none md:border-t-0">
      <Link
        href="/"
        className="hidden md:block mb-8 hover:scale-110 transition-transform"
      >
        <Image
          src="/img/icon_black.png"
          alt="Aura Music"
          width={48}
          height={48}
        />
      </Link>

      <div className="flex w-full max-md:items-center max-md:justify-around md:w-auto md:flex-col md:gap-4">
        <nav aria-label="Principal" className={groupClass}>
          <NavItem href="/" label="Início" icon={<Home size={22} />} />
          <NavItem
            href="/playlists"
            label="Playlists"
            icon={<Library size={22} />}
          />
          <NavItem
            href="/favorites"
            label="Favoritos"
            icon={<Heart size={22} />}
          />
          {/* só esconde o atalho: quem protege é a API */}
          {user?.role === "ADMIN" && (
            <>
              <NavItem
                href="/tracks/new"
                icon={<Plus size={22} />}
                label="Cadastrar música"
              />
              <NavItem
                href="/tracks/delete"
                icon={<Trash2 size={22} />}
                label="Remover música"
              />
            </>
          )}
        </nav>

        <div className={groupClass}>
          <NavItem
            href="/profile"
            label="Perfil"
            icon={<UserCircle2 size={24} />}
          />
          <button
            type="button"
            title="Sair"
            aria-label="Sair"
            onClick={logout}
            className={`${itemClass} ${idleClass}`}
          >
            <LogOut size={24} />
          </button>
        </div>
      </div>
    </aside>
  );
}
