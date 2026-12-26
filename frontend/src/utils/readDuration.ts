/** Duração em segundos de um áudio, lida pelo próprio navegador. */
export function readDuration(src: string) {
  return new Promise<number>((resolve, reject) => {
    const fail = () =>
      reject(new Error("Não foi possível ler o áudio. Confira o arquivo."));
    const audio = new Audio();
    audio.preload = "metadata";
    audio.onloadedmetadata = () =>
      Number.isFinite(audio.duration)
        ? resolve(Math.max(1, Math.round(audio.duration)))
        : fail();
    audio.onerror = fail;
    audio.src = src;
  });
}
