import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { CikisButonu } from "./cikis-butonu";

export const metadata = { title: "Panel · mesailerim" };

async function Icerik() {
  const session = await getSession();
  if (!session) redirect("/giris");

  return (
    <>
      <p className="text-zinc-600 dark:text-zinc-400">
        {session.user.displayUsername ?? session.user.username} olarak giriş
        yaptın.
      </p>
      <p className="rounded-xl bg-zinc-100 p-4 dark:bg-zinc-900">
        Mesai girişi çok yakında burada olacak.
      </p>
      <CikisButonu />
    </>
  );
}

export default function PanelSayfasi() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">mesailerim</h1>
      <Suspense>
        <Icerik />
      </Suspense>
    </main>
  );
}
