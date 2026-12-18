import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { GirisFormu } from "./giris-formu";

export const metadata = { title: "Giriş · mesailerim" };

async function Icerik() {
  if (await getSession()) redirect("/panel");
  return <GirisFormu />;
}

export default function GirisSayfasi() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Giriş yap</h1>
      <Suspense>
        <Icerik />
      </Suspense>
    </main>
  );
}
