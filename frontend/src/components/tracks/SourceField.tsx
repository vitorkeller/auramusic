import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MAX_MB } from "@/services/upload";
import type { UploadKind } from "@/types";

const ACCEPT: Record<UploadKind, string> = {
  audio: ".mp3,.m4a,.ogg,.wav,.flac",
  cover: "image/jpeg,image/png,image/webp",
};

type Props = {
  kind: UploadKind;
  label: string;
  required?: boolean;
  onChange: (file: File | null) => void;
};

/** Seleção do arquivo de áudio ou de capa a enviar. */
export function SourceField({ kind, label, required, onChange }: Props) {
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="file"
        accept={ACCEPT[kind]}
        required={required}
        aria-describedby={`${id}-limit`}
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        className="text-sm"
      />
      <span id={`${id}-limit`} className="text-xs text-gray-500">
        Até {MAX_MB[kind]} MB
      </span>
    </div>
  );
}
