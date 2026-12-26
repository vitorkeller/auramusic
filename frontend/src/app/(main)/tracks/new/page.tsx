"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { SourceField } from "@/components/tracks/SourceField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/hooks/useSession";
import { api } from "@/services/api";
import { uploadFile } from "@/services/upload";
import { readDuration } from "@/utils/readDuration";

const textFields = [
  { name: "title", label: "Título", required: true },
  { name: "artist", label: "Artista", required: true },
  { name: "album", label: "Álbum (opcional)", required: false },
] as const;

// Lê a duração do arquivo local, antes de qualquer envio
async function durationOf(file: File) {
  const local = URL.createObjectURL(file);
  try {
    return await readDuration(local);
  } finally {
    URL.revokeObjectURL(local);
  }
}

export default function NewTrackPage() {
  const router = useRouter();
  const user = useSession();
  const [text, setText] = useState({ title: "", artist: "", album: "" });
  const [audio, setAudio] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  if (user?.role !== "ADMIN")
    return <p className="p-8 text-gray-400">Apenas administradores.</p>;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!audio) return; // o campo é obrigatório
    setError("");
    setIsSaving(true);
    try {
      // Lê a duração antes: áudio inválido nem chega a ser enviado
      const duration_seconds = await durationOf(audio);
      const file_url = await uploadFile(audio, "audio");
      const cover_url = cover ? await uploadFile(cover, "cover") : undefined;

      const track = await api.createTrack({
        title: text.title,
        artist: text.artist,
        album: text.album.trim() || undefined, // a API usa "Single"
        duration_seconds,
        file_url,
        cover_url,
      });
      router.push(`/tracks?q=${encodeURIComponent(track.title)}`);
    } catch (e) {
      setError((e as Error).message);
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="px-4 pt-10 pb-8 md:px-8 md:pt-14 md:pb-32 max-w-xl mx-auto flex flex-col gap-6">
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
          Cadastrar música
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {textFields.map(({ name, label, required }) => (
            <div key={name} className="flex flex-col gap-2">
              <Label htmlFor={name}>{label}</Label>
              <Input
                id={name}
                required={required}
                maxLength={120}
                value={text[name]}
                onChange={(e) => setText({ ...text, [name]: e.target.value })}
              />
            </div>
          ))}

          <SourceField
            kind="audio"
            label="Áudio"
            required
            onChange={setAudio}
          />
          <SourceField
            kind="cover"
            label="Capa do álbum (opcional; a capa existente é mantida)"
            onChange={setCover}
          />

          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" loading={isSaving}>
            {isSaving ? "Enviando..." : "Cadastrar"}
          </Button>
        </form>
      </div>
    </>
  );
}
