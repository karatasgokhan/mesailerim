import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AyrilincaSifirla } from "@/components/ayrilinca-sifirla";
import { MetinLink } from "@/components/ui";
import { sayiYaz } from "@/lib/ayarlar";
import { ayarlariGetir } from "@/lib/mesai-sorgular";
import { getSession } from "@/lib/session";
import { CikisButonu } from "../cikis-butonu";
import { AyarFormu } from "./ayar-formu";

export const metadata = { title: "Ayarlar · mesailerim" };

async function Icerik() {
  const session = await getSession();
  if (!session) redirect("/giris");
  const { ayarlar, saatUcreti } = await ayarlariGetir(session.user.id);

  return (
    <>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Hesaplama</h2>
        <AyrilincaSifirla>
          <AyarFormu
            degerler={{
              esik: sayiYaz(ayarlar.haftalikEsikDakika / 60),
              fazlaMesai: sayiYaz(ayarlar.fazlaMesaiCarpani),
              haftaTatili: sayiYaz(ayarlar.haftaTatiliCarpani),
              resmiTatil: sayiYaz(ayarlar.resmiTatilCarpani),
              tatilGunu: String(ayarlar.haftaTatiliGunu),
              ucret: saatUcreti === null ? "" : sayiYaz(saatUcreti),
            }}
          />
        </AyrilincaSifirla>
      </section>

      <section className="flex flex-col gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <h2 className="text-xl font-semibold">Hesap</h2>
        <div className="flex items-center justify-between gap-3">
          <span className="text-zinc-600 dark:text-zinc-400">
            {session.user.displayUsername ?? session.user.username}
          </span>
          <CikisButonu />
        </div>
        <MetinLink href="/aydinlatma">
          Kişisel verilerin (aydınlatma metni)
        </MetinLink>
        <MetinLink href="/panel/ayarlar/hesabi-sil">
          Hesabımı ve tüm verilerimi sil
        </MetinLink>
      </section>
    </>
  );
}

export default function AyarlarSayfasi() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-6">
      <h1 className="text-2xl font-semibold tracking-tight">Ayarlar</h1>
      <Suspense>
        <Icerik />
      </Suspense>
    </main>
  );
}
