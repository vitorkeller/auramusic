"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { TrackTable } from "@/components/tracks/TrackTable";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/useApi";
import { endpoints } from "@/services/api";
import type { TrackPage } from "@/types";

const PAGE_SIZE = 20;

function Catalog() {
  const router = useRouter();
  // A URL é a fonte da verdade do termo pesquisado
  const q = (useSearchParams().get("q") ?? "").trim().slice(0, 100);

  const [text, setText] = useState(q); // o que está no campo
  const [written, setWritten] = useState(q); // último termo que o campo gravou na URL
  const [seen, setSeen] = useState(q);
  const [page, setPage] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // A URL mudou: ajusta o estado durante a renderização, sem efeito extra
  if (q !== seen) {
    setSeen(q);
    setPage(0);
    if (q !== written) {
      // veio de fora (histórico ou link), então o campo acompanha
      setText(q);
      setWritten(q);
    }
  }

  // Voltar/Avançar (e sair da página) cancelam uma escrita ainda pendente
  useEffect(() => {
    const cancel = () => clearTimeout(timer.current);
    window.addEventListener("popstate", cancel);
    return () => {
      window.removeEventListener("popstate", cancel);
      cancel();
    };
  }, []);

  const commit = (term: string) => {
    if (term === q) return; // a URL já está certa
    setWritten(term);
    // Troca a URL sem criar entrada no histórico nem consultar o servidor
    const url = term ? `/tracks?q=${encodeURIComponent(term)}` : "/tracks";
    window.history.replaceState(null, "", url);
  };

  const handleType = (value: string) => {
    setText(value);
    clearTimeout(timer.current);
    const term = value.trim();
    if (!term)
      commit(""); // limpar é imediato
    else timer.current = setTimeout(() => commit(term), 300);
  };

  const goBack = () => {
    // Se o site foi aberto direto aqui, não há para onde voltar dentro dele
    const { navigation } = window as { navigation?: { canGoBack: boolean } };
    if (navigation?.canGoBack) router.back();
    else router.push("/");
  };

  const { data, error, isLoading } = useApi<TrackPage>(
    endpoints.tracks({ q, limit: PAGE_SIZE, offset: page * PAGE_SIZE }),
  );
  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;

  return (
    <>
      <Header value={text} onType={handleType} />

      <div className="p-4 md:p-8 md:pb-10 flex flex-col gap-6">
        <button
          type="button"
          onClick={goBack}
          className="self-start flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={18} aria-hidden />
          Voltar
        </button>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight break-words">
            {q ? `Resultados para “${q}”` : "Todas as músicas"}
          </h1>
          <p className="text-sm text-gray-400" aria-live="polite">
            {data ? `${data.total} músicas` : isLoading ? "Carregando..." : ""}
          </p>
        </div>

        {error && <p role="alert" className="text-red-500 text-sm">{error.message}</p>}

        {data && data.items.length > 0 && <TrackTable tracks={data.items} />}

        {totalPages > 1 && (
          <nav
            aria-label="Paginação"
            className="flex items-center justify-center gap-4"
          >
            <Button
              variant="secondary"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              Anterior
            </Button>
            <span className="text-sm text-gray-400" aria-live="polite">
              {page + 1} de {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Próxima
            </Button>
          </nav>
        )}
      </div>
    </>
  );
}

// useSearchParams exige um limite de Suspense no build
export default function TracksPage() {
  return (
    <Suspense>
      <Catalog />
    </Suspense>
  );
}
