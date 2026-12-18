import { Suspense } from "react";
import Link from "next/link";
import {
  aralikToplami,
  gunlukDokum,
  haftaBasi,
  toplamDakika,
  ucreteEsasDakika,
  type Ayarlar,
  type Dokum,
} from "@/lib/hesap";
import {
  ayAraligi,
  ayKaydir,
  ayYaz,
  bugun,
  gunEkle,
  sureYaz,
  tarihYaz,
} from "@/lib/mesai";
import { GUNLER, sayiYaz, tlYaz } from "@/lib/ayarlar";
import { ayarlariGetir, kayitlariGetir } from "@/lib/mesai-sorgular";
import { oturumluKullanici } from "@/lib/session";
import { DINI_BAYRAM_YILLARI, tatilBilgisi } from "@/lib/tatiller";

export const metadata = { title: "Özet · mesailerim" };

function kisaTarih(tarih: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  }).format(new Date(`${tarih}T00:00:00Z`));
}

function Satir({
  etiket,
  dakika,
  vurgu,
}: {
  etiket: string;
  dakika: number;
  vurgu?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <dt
        className={vurgu ? "font-semibold" : "text-zinc-600 dark:text-zinc-400"}
      >
        {etiket}
      </dt>
      <dd
        className={`tabular-nums ${vurgu ? "text-lg font-semibold" : "font-medium"}`}
      >
        {sureYaz(Math.round(dakika))}
      </dd>
    </div>
  );
}

function DokumListesi({
  d,
  ayarlar,
  saatUcreti,
}: {
  d: Dokum;
  ayarlar: Ayarlar;
  saatUcreti: number | null;
}) {
  const esas = ucreteEsasDakika(d, ayarlar);
  return (
    <dl className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
      <Satir etiket="Toplam çalışma" dakika={toplamDakika(d)} vurgu />
      <Satir etiket="Normal" dakika={d.normal} />
      <Satir
        etiket={`Fazla mesai (×${sayiYaz(ayarlar.fazlaMesaiCarpani)})`}
        dakika={d.fazlaMesai}
      />
      <Satir
        etiket={`Hafta tatilinde (×${sayiYaz(ayarlar.haftaTatiliCarpani)})`}
        dakika={d.haftaTatili}
      />
      <Satir
        etiket={`Resmi tatilde (×${sayiYaz(ayarlar.resmiTatilCarpani)})`}
        dakika={d.resmiTatil}
      />
      <Satir etiket="Ücrete esas süre" dakika={esas} vurgu />
      {saatUcreti !== null && (
        <div className="flex items-baseline justify-between gap-3 py-2">
          <dt className="font-semibold">Tahmini brüt kazanç</dt>
          <dd className="text-lg font-semibold tabular-nums">
            {tlYaz((esas / 60) * saatUcreti)}
          </dd>
        </div>
      )}
    </dl>
  );
}

async function Icerik({ searchParams }: PageProps<"/panel/ozet">) {
  const userId = await oturumluKullanici();
  const { ay: ayParam } = await searchParams;
  const ay =
    typeof ayParam === "string" && ayAraligi(ayParam)
      ? ayParam
      : bugun().slice(0, 7);
  const { ilk, son } = ayAraligi(ay)!;

  // Ayın ilk ve son haftasının tamamı gerekir; önceki gece vardiyası için bir gün daha.
  const ilkHafta = haftaBasi(ilk);
  const sonHafta = haftaBasi(son);
  const [kayitlar, { ayarlar, saatUcreti }] = await Promise.all([
    kayitlariGetir(userId, gunEkle(ilkHafta, -1), gunEkle(sonHafta, 6)),
    ayarlariGetir(userId),
  ]);
  const gunler = gunlukDokum(kayitlar, ayarlar);
  const ayToplami = aralikToplami(gunler, ilk, son);

  const haftalar: string[] = [];
  for (let h = ilkHafta; h <= sonHafta; h = gunEkle(h, 7)) haftalar.push(h);

  const tatiller: { tarih: string; ad: string; yarimGun?: true }[] = [];
  for (let g = ilk; g <= son; g = gunEkle(g, 1)) {
    const t = tatilBilgisi(g);
    if (t) tatiller.push({ tarih: g, ...t });
  }
  const yil = Number(ay.slice(0, 4));

  return (
    <>
      <nav aria-label="Ay seçimi" className="flex items-center justify-between">
        <Link
          href={`/panel/ozet?ay=${ayKaydir(ay, -1)}`}
          aria-label="Önceki ay"
          className="flex h-11 w-11 items-center justify-center rounded-full text-2xl"
        >
          ‹
        </Link>
        <h2 className="text-xl font-semibold">{ayYaz(ay)}</h2>
        <Link
          href={`/panel/ozet?ay=${ayKaydir(ay, 1)}`}
          aria-label="Sonraki ay"
          className="flex h-11 w-11 items-center justify-center rounded-full text-2xl"
        >
          ›
        </Link>
      </nav>

      <section className="rounded-xl border border-zinc-200 px-4 py-2 dark:border-zinc-800">
        <DokumListesi d={ayToplami} ayarlar={ayarlar} saatUcreti={saatUcreti} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Haftalar</h2>
        <ul className="flex flex-col divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {haftalar.map((h) => {
            const t = aralikToplami(gunler, h, gunEkle(h, 6));
            return (
              <li
                key={h}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <span className="flex flex-col">
                  <span className="font-medium">
                    {kisaTarih(h)} – {kisaTarih(gunEkle(h, 6))}
                  </span>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">
                    {t.fazlaMesai > 0
                      ? `Fazla mesai ${sureYaz(t.fazlaMesai)}`
                      : "Fazla mesai yok"}
                  </span>
                </span>
                <span className="font-medium tabular-nums">
                  {sureYaz(toplamDakika(t))}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Haftalar pazartesi başlar; aya taşan günler de haftanın toplamına
          dahildir.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Bu ayın resmi tatilleri</h2>
        {tatiller.length === 0 ? (
          <p className="text-zinc-600 dark:text-zinc-400">Resmi tatil yok.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {tatiller.map((t) => (
              <li key={t.tarih}>
                <span className="font-medium">{tarihYaz(t.tarih)}</span>
                <span className="text-zinc-600 dark:text-zinc-400">
                  {" "}
                  · {t.ad}
                  {t.yarimGun && " (13:00'ten sonra)"}
                </span>
              </li>
            ))}
          </ul>
        )}
        {!DINI_BAYRAM_YILLARI.includes(yil) && (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            {yil} yılının Ramazan ve Kurban Bayramı tarihleri henüz eklenmedi;
            bu günlerdeki çalışma normal gün sayılır.
          </p>
        )}
      </section>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Hesap kuralı: haftalık {sayiYaz(ayarlar.haftalikEsikDakika / 60)} saati
        aşan çalışma fazla mesai sayılır. {GUNLER[ayarlar.haftaTatiliGunu]}{" "}
        hafta tatili kabul edilir. Tatilde çalışılan süre kendi çarpanıyla
        hesaplanır ve haftalık süreye eklenmez. Ücrete esas süre, çarpanlar
        uygulanmış toplamdır. Sonuçlar bilgi amaçlıdır; bordronla karşılaştır.{" "}
        <Link
          href="/panel/ayarlar"
          className="font-medium underline underline-offset-4"
        >
          Ayarları değiştir
        </Link>
      </p>
    </>
  );
}

export default function OzetSayfasi(props: PageProps<"/panel/ozet">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-6">
      <h1 className="text-2xl font-semibold tracking-tight">Özet</h1>
      <Suspense>
        <Icerik {...props} />
      </Suspense>
    </main>
  );
}
