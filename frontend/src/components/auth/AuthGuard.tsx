"use client";

import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { Loading } from "@/components/ui/Loading";
import { useSession } from "@/hooks/useSession";

/** Protege todas as telas do grupo (main) em um só lugar. */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useSession();

  useEffect(() => {
    if (user === null) router.replace("/login");
  }, [user, router]);

  return user ? children : <Loading />;
}
