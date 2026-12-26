"use client";

import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { api } from "@/services/api";
import { session } from "@/services/session";

export default function LoginPage() {
  const router = useRouter();

  const login = async (username: string, password: string) => {
    session.set(await api.login({ username, password }));
    router.push("/");
  };

  return (
    <AuthForm
      title="Login"
      verb="Digite"
      submitLabel="Entrar"
      footer={{
        text: "Não tem uma conta?",
        href: "/register",
        link: "Cadastre-se",
      }}
      onSubmit={login}
    />
  );
}
