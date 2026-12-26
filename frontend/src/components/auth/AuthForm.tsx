"use client";

import { Lock, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { InputField } from "./InputField";

type Props = {
  title: string;
  verb: string;
  submitLabel: string;
  footer: { text: string; href: string; link: string };
  onSubmit: (username: string, password: string) => Promise<void>;
};

/** Estrutura comum das telas de login e cadastro. */
export function AuthForm({
  title,
  verb,
  submitLabel,
  footer,
  onSubmit,
}: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!username || !password) {
      setError("Preencha todos os campos");
      return;
    }

    setLoading(true);
    try {
      await onSubmit(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center min-h-dvh md:grid md:grid-rows-4 md:justify-items-center">
      <Link href="/">
        <Image
          className="row-span-1 pt-10 px-8 md:pt-30 md:px-0"
          src="/img/logo_black1.png"
          alt="Aura Music"
          width={310}
          height={10}
        />
      </Link>

      <div className="mt-6 row-span-3 flex-1 w-full max-w-158 md:flex-none md:self-end md:h-158 border border-white/10 rounded-t-2xl bg-white/8 backdrop-blur-md shadow-inner shadow-black/30">
        <div className="flex flex-col h-full">
          <h1 className="flex justify-center text-3xl pt-8 pb-2 font-bold">
            {title}
          </h1>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col w-full px-4 md:w-auto md:px-0 self-center"
          >
            <InputField
              label="Usuário"
              type="text"
              placeholder={`${verb} seu usuário...`}
              icon={User}
              autoComplete="username"
              value={username}
              onChange={setUsername}
            />
            <InputField
              label="Senha"
              type="password"
              placeholder={`${verb} sua senha...`}
              icon={Lock}
              autoComplete={
                title === "Login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={setPassword}
            />

            <div className="mt-2 flex flex-col gap-3">
              <Button
                type="submit"
                loading={loading}
                className="w-full md:w-120 h-13 mt-7 font-medium border border-white/10 bg-blue-800 hover:bg-blue-700 hover:scale-102"
              >
                {submitLabel}
              </Button>

              <div className="flex justify-center text-sm text-white/40">
                <span>{footer.text}</span>
                <Link
                  href={footer.href}
                  className="ml-1 hover:text-white transition-colors"
                >
                  {footer.link}
                </Link>
              </div>
            </div>

            {error && (
              <span
                role="alert"
                className="text-red-500 text-sm mt-3 text-center"
              >
                {error}
              </span>
            )}

            <span className="flex justify-center mt-10 mb-4 md:mt-50 md:mb-0 px-4 text-white/80 text-md">
              Aura Music © 2026
            </span>
          </form>
        </div>
      </div>
    </div>
  );
}
