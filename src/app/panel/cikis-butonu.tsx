"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function CikisButonu() {
  const router = useRouter();

  async function cikis() {
    await authClient.signOut();
    router.replace("/giris");
  }

  return (
    <button
      onClick={cikis}
      className="h-12 rounded-xl border border-zinc-300 px-4 font-medium dark:border-zinc-700"
    >
      Çıkış yap
    </button>
  );
}
