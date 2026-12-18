import { Suspense } from "react";
import { AyrilincaSifirla } from "@/components/ayrilinca-sifirla";
import Link from "next/link";
import {
  aralikToplami,
  gunlukDokum,
  haftaBasi,
  toplamDakika,
} from "@/lib/hesap";
import {
  ayAraligi,
  ayKaydir,
  ayYaz,
  bugun,
  gunEkle,
  geceyeTasar,
  netDakika,
  saatYaz,
  sureYaz,
  tarihYaz,
} from "@/lib/mesai";
import {
  ayarlariGetir,
  kayitlariGetir,
  sablonlariGetir,
} from "@/lib/mesai-sorgular";
import { getSession } from "@/lib/session";
import { tatilBilgisi } from "@/lib/tatiller";
import { redirect } from "next/navigation";
import { HizliEkle } from "./hizli-ekle";

export const metadata = { title: "Kayıtlar · mesailerim" };

type Kayit = Awaited<ReturnType<typeof kayitlariGetir>>[number];

function gunlereAyir(kayitlar: Kayit[]) {
  const gunler = new Map<string, Kayit[]>();
  for (const k of kayitlar) {
    gunler.set(k.workDate, [...(gunler.get(k.workDate) ?? []), k]);
  }
  return [...gunler.entries()];
}

function GunRozeti({
  tarih,
  haftaTatiliGunu,
}: {
  tarih: string;
  haftaTatiliGunu: number;
}) {
  const tatil = tatilBilgisi(tarih);
  if (tatil) {
    return (
      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-300">
        {tatil.ad}
      </span>
    );
  }
  if (new Date(`${tarih}T00:00:00Z`).getUTCDay() === haftaTatiliGunu) {
    return (
      <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs text-sky-900 dark:bg-sky-950 dark:text-sky-300">
        Hafta tatili
      </span>
    );
  }
  return null;
}

async function Icerik({ searchParams }: PageProps<"/panel">) {
  const session = await getSession();
  if (!session) redirect("/giris");
  const userId = session.user.id;

  const { ay: ayParam } = await searchParams;
  const buAy = bugun().slice(0, 7);
  const ay = typeof ayParam === "string" && ayAraligi(ayParam) ? ayParam : buAy;
  const { ilk, son } = ayAraligi(ay)!;

  // Fazla mesai haftalık hesaplandığı için ayın ilk ve son haftasının tamamı
  // (ve önceki günün gece vardiyası) gerekir; liste yalnızca bu ayı gösterir.
  const [tumKayitlar, sablonlar, { ayarlar }] = await Promise.all([
    kayitlariGetir(
      userId,
      gunEkle(haftaBasi(ilk), -1),
      gunEkle(haftaBasi(son), 6),
    ),
    sablonlariGetir(userId),
    ayarlariGetir(userId),
  ]);
  const kayitlar = tumKayitlar.filter(
    (k) => k.workDate >= ilk && k.workDate <= son,
  );
  const ayToplami = aralikToplami(gunlukDokum(tumKayitlar, ayarlar), ilk, son);

  return (
    <>
      {sablonlar.length > 0 ? (
        <AyrilincaSifirla>
          <HizliEkle
            sablonlar={sablonlar.map((s) => ({
              id: s.id,
              ad: s.name,
              saatler: `${saatYaz(s.startMinute)}–${saatYaz(s.endMinute)}`,
            }))}
          />
        </AyrilincaSifirla>
      ) : (
        <p className="text-zinc-600 dark:text-zinc-400">
          Sık çalıştığın vardiyaları{" "}
          <Link
            href="/panel/sablonlar"
            className="font-medium underline underline-offset-4"
          >
            şablon olarak ekle
          </Link>
          , buradan tek dokunuşla kaydet.
        </p>
      )}

      <Link
        href={
          ay === buAy ? "/panel/kayit/yeni" : `/panel/kayit/yeni?tarih=${ilk}`
        }
        className="flex h-14 items-center justify-center rounded-xl bg-zinc-900 text-lg font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        + Yeni kayıt
      </Link>

      <nav aria-label="Ay seçimi" className="flex items-center justify-between">
        <Link
          href={`/panel?ay=${ayKaydir(ay, -1)}`}
          aria-label="Önceki ay"
          className="flex h-11 w-11 items-center justify-center rounded-full text-2xl"
        >
          ‹
        </Link>
        <h2 className="text-xl font-semibold">{ayYaz(ay)}</h2>
        <Link
          href={`/panel?ay=${ayKaydir(ay, 1)}`}
          aria-label="Sonraki ay"
          className="flex h-11 w-11 items-center justify-center rounded-full text-2xl"
        >
          ›
        </Link>
      </nav>

      {kayitlar.length > 0 && (
        <Link
          href={`/panel/ozet?ay=${ay}`}
          className="flex items-center justify-between gap-3 rounded-xl bg-zinc-100 px-4 py-3 dark:bg-zinc-900"
        >
          <span className="flex flex-col">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              Bu ay toplam
            </span>
            <span className="text-lg font-semibold tabular-nums">
              {sureYaz(toplamDakika(ayToplami))}
            </span>
          </span>
          <span className="flex flex-col items-end">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              Fazla mesai
            </span>
            <span className="text-lg font-semibold text-amber-700 tabular-nums dark:text-amber-400">
              {sureYaz(ayToplami.fazlaMesai)}
            </span>
          </span>
          <span aria-hidden="true" className="text-2xl text-zinc-400">
            ›
          </span>
        </Link>
      )}

      {kayitlar.length === 0 ? (
        <p className="rounded-xl bg-zinc-100 p-4 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
          Bu ay için kayıt yok.
        </p>
      ) : (
        <ol className="flex flex-col gap-4">
          {gunlereAyir(kayitlar).map(([tarih, gunKayitlari]) => (
            <li key={tarih} className="flex flex-col gap-1.5">
              <h3 className="flex flex-wrap items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                {tarihYaz(tarih)}
                <GunRozeti
                  tarih={tarih}
                  haftaTatiliGunu={ayarlar.haftaTatiliGunu}
                />
              </h3>
              <ul className="flex flex-col divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                {gunKayitlari.map((k) => (
                  <li key={k.id}>
                    <Link
                      href={`/panel/kayit/${k.id}`}
                      className="flex min-h-16 items-center justify-between gap-3 px-4 py-3"
                    >
                      <span className="flex min-w-0 flex-col">
                        <span className="text-lg font-medium tabular-nums">
                          {saatYaz(k.startMinute)}–{saatYaz(k.endMinute)}
                          {geceyeTasar(k) && (
                            <span className="text-sm font-normal"> (+1)</span>
                          )}
                        </span>
                        <span className="truncate text-sm text-zinc-600 dark:text-zinc-400">
                          {[
                            k.breakMinutes > 0 && `mola ${k.breakMinutes} dk`,
                            k.note,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                      <span className="shrink-0 font-medium tabular-nums">
                        {sureYaz(netDakika(k))}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

export default function PanelSayfasi(props: PageProps<"/panel">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-6">
      <h1 className="text-2xl font-semibold tracking-tight">mesailerim</h1>
      <Suspense>
        <Icerik {...props} />
      </Suspense>
    </main>
  );
}
