import type { UploadKind } from "@/types";
import { api } from "./api";

// Limites do plano gratuito do Cloudinary
export const MAX_MB: Record<UploadKind, number> = { audio: 100, cover: 10 };

/** Envia o arquivo direto ao Cloudinary, com a assinatura gerada pela API. */
export async function uploadFile(file: File, kind: UploadKind) {
  if (file.size > MAX_MB[kind] * 1024 * 1024)
    throw new Error(`O arquivo deve ter no máximo ${MAX_MB[kind]} MB`);

  const { upload_url, fields } = await api.uploadSignature(kind);
  const body = new FormData();
  body.append("file", file);
  Object.entries(fields).forEach(([name, value]) => body.append(name, value));

  // Outra origem: o cookie de sessão não vai junto, só a assinatura
  const response = await fetch(upload_url, { method: "POST", body });
  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(data?.error?.message ?? "Erro no upload do arquivo");

  return data.secure_url as string;
}
