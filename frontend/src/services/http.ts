import { session } from "./session";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

type Options = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: object | FormData;
};

export async function http<T>(
  path: string,
  { method = "GET", body }: Options = {},
): Promise<T> {
  const headers = new Headers();
  // No FormData o navegador define o Content-Type sozinho
  const isJson = body !== undefined && !(body instanceof FormData);
  if (isJson) headers.set("Content-Type", "application/json");

  // Caminho relativo: mesma origem, então o navegador envia o cookie de sessão
  const response = await fetch(path, {
    credentials: "same-origin",
    method,
    headers,
    body: isJson ? JSON.stringify(body) : (body as FormData | undefined),
  });

  if (!response.ok) {
    if (response.status === 401) session.set(null); // o AuthGuard redireciona
    const data = await response.json().catch(() => null);
    const detail =
      typeof data?.detail === "string" ? data.detail : "Erro na requisição";
    throw new ApiError(response.status, detail);
  }

  return response.json() as Promise<T>;
}
