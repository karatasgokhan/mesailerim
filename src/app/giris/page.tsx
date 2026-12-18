import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { GirisFormu } from "./giris-formu";

export const metadata = { title: "Giriş · mesailerim" };

async function Icerik({ searchParams }: PageProps<"/giris">) {
  if (await getSession()) redirect("/panel");
  const { hata } = await searchParams;

  return (
    <>
      {hata && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200"
        >
          Bu giriş bağlantısı geçersiz ya da süresi dolmuş. Yeni bir bağlantı
          iste.
        </p>
      )}
      <GirisFormu />
    </>
  );
}

export default function GirisSayfasi(props: PageProps<"/giris">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Giriş yap</h1>
      <Suspense>
        <Icerik {...props} />
      </Suspense>
    </main>
  );
}
