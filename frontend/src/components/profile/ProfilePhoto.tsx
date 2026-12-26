"use client";

import { Camera, Loader2 } from "lucide-react";
import Image from "next/image";
import { ChangeEvent, useRef, useState } from "react";

const MAX_BYTES = 10 * 1024 * 1024;

type Props = {
  src: string;
  alt: string;
  editable: boolean;
  onUpload: (file: File) => Promise<void>;
};

export function ProfilePhoto({ src, alt, editable, onUpload }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    if (file.size > MAX_BYTES) {
      alert("A imagem é muito grande! O tamanho máximo permitido é de 10MB.");
    } else {
      const url = URL.createObjectURL(file);
      setPreview(url);
      try {
        await onUpload(file);
      } catch (error) {
        console.error("Erro no upload da foto", error);
        alert("Ocorreu um erro ao salvar a imagem. Tente novamente.");
      } finally {
        setPreview(null);
        URL.revokeObjectURL(url);
      }
    }
    input.value = ""; // permite escolher o mesmo arquivo de novo
  };

  return (
    <div className="relative w-40 h-40 rounded-full overflow-hidden border-4 border-blue-600 shadow-[0_0_30px_rgba(37,99,235,0.3)] bg-zinc-800 flex items-center justify-center group mt-4">
      <Image
        src={preview ?? src}
        alt={alt}
        fill
        sizes="160px"
        className="object-cover"
      />

      {editable && (
        <button
          type="button"
          aria-label="Mudar foto de perfil"
          disabled={preview !== null}
          onClick={() => inputRef.current?.click()}
          className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center cursor-pointer rounded-full focus-visible:opacity-100 focus-visible:-outline-offset-4 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity backdrop-blur-sm z-20"
        >
          {preview !== null ? (
            <Loader2 className="text-white mb-2 animate-spin" size={28} />
          ) : (
            <Camera className="text-white mb-2" size={28} />
          )}
          <span className="text-white text-xs font-bold uppercase tracking-wider">
            Mudar Foto
          </span>
        </button>
      )}

      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        accept="image/*"
        className="hidden"
      />
    </div>
  );
}
