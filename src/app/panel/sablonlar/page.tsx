import { Suspense } from "react";
import { AyrilincaSifirla } from "@/components/ayrilinca-sifirla";
import Link from "next/link";
import { geceyeTasar, netDakika, saatYaz, sureYaz } from "@/lib/mesai";
import { sablonlariGetir } from "@/lib/mesai-sorgular";
import { oturumluKullanici } from "@/lib/session";
import { SablonFormu } from "./sablon-formu";

export const metadata = { title: "Şablonlar · mesailerim" };

function Liste({
  sablonlar,
}: {
  sablonlar: Awaited<ReturnType<typeof sablonlariGetir>>;
}) {
  if (sablonlar.length === 0) {
    return (
      <p className="rounded-xl bg-zinc-100 p-4 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
        Henüz şablonun yok. Sık çalıştığın vardiyaları ekle; kayıt girerken tek
        dokunuşla kullanırsın.
      </p>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {sablonlar.map((s) => (
        <li key={s.id}>
          <Link
            href={`/panel/sablonlar/${s.id}`}
            className="flex min-h-16 items-center justify-between gap-3 px-4 py-3"
          >
            <span className="flex flex-col">
              <span className="text-lg font-medium">{s.name}</span>
              <span className="text-zinc-600 dark:text-zinc-400">
                {saatYaz(s.startMinute)}–{saatYaz(s.endMinute)}
                {geceyeTasar(s) && " (+1)"}
                {s.breakMinutes > 0 && ` · mola ${s.breakMinutes} dk`}
              </span>
            </span>
            <span className="shrink-0 font-medium tabular-nums">
              {sureYaz(netDakika(s))}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function Icerik() {
  const userId = await oturumluKullanici();
  const sablonlar = await sablonlariGetir(userId);

  return (
    <>
      <Liste sablonlar={sablonlar} />
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Yeni şablon</h2>
        <AyrilincaSifirla>
          <SablonFormu
            baslangicDegerleri={{ ad: "", baslangic: "", bitis: "", mola: "0" }}
          />
        </AyrilincaSifirla>
      </section>
    </>
  );
}

export default function SablonlarSayfasi() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-6">
      <h1 className="text-2xl font-semibold tracking-tight">Şablonlar</h1>
      <Suspense>
        <Icerik />
      </Suspense>
    </main>
  );
}
