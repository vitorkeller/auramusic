"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useRef, useState } from "react";

type Props = {
  /** Valor controlado pela página do catálogo. Sem ele, o Header guarda o próprio. */
  value?: string;
  onType?: (value: string) => void;
};

export function Header({ value, onType }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [ownValue, setOwnValue] = useState("");
  const text = value ?? ownValue;

  const change = (next: string) => {
    setOwnValue(next);
    onType?.(next);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    // No catálogo o resultado já está na tela
    if (!onType) router.push(`/tracks?q=${encodeURIComponent(text.trim())}`);
  };

  return (
    <header className="w-full px-4 pt-4 pb-2 md:px-8 md:pt-8 md:pb-4">
      <form
        role="search"
        onSubmit={handleSubmit}
        className="flex items-center border border-white/10 rounded-full bg-white/5 backdrop-blur-xl shadow-lg w-full transition-all hover:bg-white/10 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/40"
      >
        <Search
          size={22}
          className="ml-4 mr-2 md:ml-6 md:mr-3 shrink-0 opacity-60"
          aria-hidden
        />
        <input
          ref={inputRef}
          className="w-full min-w-0 outline-none bg-transparent text-white placeholder-gray-400 py-3 md:py-4 pr-4 text-base md:text-lg font-medium tracking-wide rounded-r-full [&::-webkit-search-cancel-button]:appearance-none"
          type="search"
          aria-label="Buscar músicas, artistas ou álbuns"
          placeholder="Buscar músicas, artistas ou álbuns"
          maxLength={100}
          value={text}
          onChange={(e) => change(e.target.value)}
        />
        {text && (
          <button
            type="button"
            aria-label="Limpar busca"
            title="Limpar busca"
            className="mr-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10"
            onClick={() => {
              change("");
              inputRef.current?.focus();
            }}
          >
            <X size={20} />
          </button>
        )}
      </form>
    </header>
  );
}
