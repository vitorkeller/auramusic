"use client";

import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { api } from "@/services/api";
import { ApiError } from "@/services/http";

export default function RegisterPage() {
  const router = useRouter();

  const register = async (username: string, password: string) => {
    try {
      await api.register({ username, password });
    } catch (error) {
      // 422: os dados não passaram na validação da API
      if (error instanceof ApiError && error.status === 422) {
        throw new Error(
          "Use um usuário de 3 a 30 caracteres e uma senha de pelo menos 8",
        );
      }
      throw error;
    }
    router.push("/login");
  };

  return (
    <AuthForm
      title="Cadastro"
      verb="Crie"
      submitLabel="Registrar"
      footer={{ text: "Já tem uma conta?", href: "/login", link: "Entrar" }}
      onSubmit={register}
    />
  );
}
