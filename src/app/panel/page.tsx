import { Suspense } from "react";
import Link from "next/link";
import { AyrilincaSifirla } from "@/components/ayrilinca-sifirla";
import {
  bugun,
  donem,
  donemKaydir,
  donemYaz,
  gorunumCoz,
  sureYaz,
  tarihHatasi,
  tarihYaz,
  type Gorunum,
} from "@/lib/mesai";
import { kayitlariGetir } from "@/lib/mesai-sorgular";
import { oturumluKullanici } from "@/lib/session";
import { MesaiFormu } from "./mesai-formu";

export const metadata = { title: "mesailerim" };

const GORUNUMLER: { deger: Gorunum; etiket: string }[] = [
  { deger: "gun", etiket: "Gün" },
  { deger: "hafta", etiket: "Hafta" },
  { deger: "ay", etiket: "Ay" },
];

async function Icerik({ searchParams }: PageProps<"/panel">) {
  const userId = await oturumluKullanici();
  const p = await searchParams;
  const bugunTarih = bugun();
  const gorunum = gorunumCoz(p.gorunum);
  const tarih =
    typeof p.tarih === "string" && !tarihHatasi(p.tarih, bugunTarih)
      ? p.tarih
      : bugunTarih;

  const { ilk, son } = donem(gorunum, tarih);
  const kayitlar = await kayitlariGetir(userId, ilk, son);
  const toplam = kayitlar.reduce((t, k) => t + k.minutes, 0);
  const adres = (g: Gorunum, t: string) => `/panel?gorunum=${g}&tarih=${t}`;

  return (
    <>
      <AyrilincaSifirla>
        <MesaiFormu bugun={bugunTarih} />
      </AyrilincaSifirla>

      <section className="flex flex-col gap-4 border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <nav
          aria-label="Görünüm"
          className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900"
        >
          {GORUNUMLER.map((g) => (
            <Link
              key={g.deger}
              href={adres(g.deger, tarih)}
              scroll={false}
              aria-current={gorunum === g.deger ? "page" : undefined}
              className="flex h-11 items-center justify-center rounded-lg font-medium text-zinc-600 aria-[current=page]:bg-white aria-[current=page]:text-zinc-900 aria-[current=page]:shadow-sm dark:text-zinc-400 dark:aria-[current=page]:bg-zinc-700 dark:aria-[current=page]:text-zinc-100"
            >
              {g.etiket}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-between">
          <Link
            href={adres(gorunum, donemKaydir(gorunum, tarih, -1))}
            scroll={false}
            aria-label="Önceki"
            className="flex h-11 w-11 items-center justify-center rounded-full text-2xl"
          >
            ‹
          </Link>
          <div className="flex flex-col items-center text-center">
            <h2 className="text-zinc-600 dark:text-zinc-400">
              {donemYaz(gorunum, tarih)}
            </h2>
            <p className="text-3xl font-semibold tabular-nums">
              {sureYaz(toplam)}
            </p>
          </div>
          <Link
            href={adres(gorunum, donemKaydir(gorunum, tarih, 1))}
            scroll={false}
            aria-label="Sonraki"
            className="flex h-11 w-11 items-center justify-center rounded-full text-2xl"
          >
            ›
          </Link>
        </div>

        {kayitlar.length === 0 ? (
          <p className="text-center text-zinc-600 dark:text-zinc-400">
            Kayıt yok.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {kayitlar.map((k) => (
              <li key={k.id}>
                <Link
                  href={`/panel/kayit/${k.id}`}
                  className="flex min-h-14 items-center justify-between gap-3 px-4 py-3"
                >
                  <span>{tarihYaz(k.workDate)}</span>
                  <span className="flex shrink-0 items-center gap-2 font-medium tabular-nums">
                    {sureYaz(k.minutes)}
                    <span aria-hidden="true" className="text-zinc-400">
                      ›
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function PanelSayfasi(props: PageProps<"/panel">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">mesailerim</h1>
        <Link
          href="/panel/ayarlar"
          className="flex h-11 items-center font-medium text-zinc-600 dark:text-zinc-400"
        >
          Ayarlar
        </Link>
      </div>
      <Suspense>
        <Icerik {...props} />
      </Suspense>
    </main>
  );
}
