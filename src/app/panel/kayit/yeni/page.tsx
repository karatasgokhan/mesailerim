import { Suspense } from "react";
import { AyrilincaSifirla } from "@/components/ayrilinca-sifirla";
import { UstBaslik } from "@/components/ust-baslik";
import { bugun, tarihHatasi } from "@/lib/mesai";
import { sablonOzetleri } from "@/lib/mesai-sorgular";
import { oturumluKullanici } from "@/lib/session";
import { KayitFormu } from "../kayit-formu";

export const metadata = { title: "Yeni kayıt · mesailerim" };

async function Icerik({ searchParams }: PageProps<"/panel/kayit/yeni">) {
  const userId = await oturumluKullanici();
  const { tarih } = await searchParams;
  const bugunTarih = bugun();
  const secilen =
    typeof tarih === "string" && !tarihHatasi(tarih, bugunTarih)
      ? tarih
      : bugunTarih;

  return (
    <AyrilincaSifirla>
      <KayitFormu
        baslangicDegerleri={{
          tarih: secilen,
          baslangic: "",
          bitis: "",
          mola: "0",
          not: "",
        }}
        sablonlar={await sablonOzetleri(userId)}
      />
    </AyrilincaSifirla>
  );
}

export default function YeniKayitSayfasi(
  props: PageProps<"/panel/kayit/yeni">,
) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <UstBaslik baslik="Yeni kayıt" geri="/panel" />
      <Suspense>
        <Icerik {...props} />
      </Suspense>
    </main>
  );
}
