"use client";

import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { ReleaseCard } from "@/components/tracks/ReleaseCard";
import { TopChartItem } from "@/components/tracks/TopChartItem";
import { useApi } from "@/hooks/useApi";
import { endpoints } from "@/services/api";
import type { TrackPage } from "@/types";

export default function HomePage() {
  // O resto do catálogo fica em /tracks
  const { data } = useApi<TrackPage>(endpoints.tracks({ limit: 3 }));
  const { data: recent } = useApi<TrackPage>(
    endpoints.tracks({ limit: 16, sort: "recent" }),
  );
  const topCharts = data?.items ?? [];
  const newReleases = recent?.items ?? [];
  const releaseRows = [
    newReleases.slice(0, 8),
    newReleases.slice(8, 16),
  ].filter((row) => row.length > 0);

  return (
    <>
      <Header />
      <h1 className="sr-only">Início</h1>

      <div className="p-4 md:p-8 md:pb-10 flex flex-col gap-8 md:gap-12">
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-8">
          <section
            aria-labelledby="hero-title"
            className="relative isolate flex flex-col justify-end min-w-0 min-h-72 md:min-h-80 overflow-hidden rounded-3xl border border-white/5"
          >
            <Image
              src="/img/hero-concert.jpg"
              alt=""
              fill
              sizes="(min-width: 768px) 66vw, 100vw"
              loading="eager"
              fetchPriority="high"
              className="-z-20 object-cover object-[center_45%]"
            />
            {/* escurece a base e a esquerda, onde fica o texto */}
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/45 via-50% to-transparent"
            />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-linear-to-r from-[#030b1f]/85 via-[#030b1f]/35 to-transparent to-80%"
            />

            <div className="flex flex-col gap-2 md:gap-3 p-6 md:p-10">
              <h2
                id="hero-title"
                className="max-w-md text-3xl lg:text-5xl font-bold text-white tracking-tight text-balance drop-shadow-lg"
              >
                Sinta a música. Viva o som.
              </h2>
              <p className="max-w-sm text-sm md:text-base text-white/85 text-balance drop-shadow">
                Explore faixas, crie suas playlists e ouça onde quiser.
              </p>
            </div>
          </section>

          <div className="flex flex-col gap-6 min-w-0">
            <h3 className="text-xl font-bold text-white tracking-tight">
              Destaques
            </h3>
            {topCharts.length === 0 ? (
              <p className="text-gray-500 text-sm">Nenhuma música ainda</p>
            ) : (
              <div className="flex flex-col gap-4">
                {topCharts.map((track) => (
                  <TopChartItem
                    key={track.id}
                    track={track}
                    queue={topCharts}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              New releases.
            </h2>
            <Link
              href="/tracks"
              className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
            >
              Mostrar tudo
            </Link>
          </div>

          {newReleases.length === 0 ? (
            <p className="text-gray-500 text-sm">
              Adicione mais músicas no banco de dados para ver aqui.
            </p>
          ) : (
            <div className="flex flex-col gap-3 md:gap-6">
              {releaseRows.map((row) => (
                <div
                  key={row[0].id}
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-6"
                >
                  {row.map((track) => (
                    <ReleaseCard
                      key={track.id}
                      track={track}
                      queue={newReleases}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
