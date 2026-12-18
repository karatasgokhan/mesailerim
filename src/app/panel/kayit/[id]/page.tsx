import { Suspense } from "react";
import { AyrilincaSifirla } from "@/components/ayrilinca-sifirla";
import { notFound } from "next/navigation";
import { SilButonu } from "@/components/sil-butonu";
import { UstBaslik } from "@/components/ust-baslik";
import { saatYaz } from "@/lib/mesai";
import { kayitSil } from "@/lib/mesai-islemleri";
import { kayitGetir, sablonOzetleri } from "@/lib/mesai-sorgular";
import { oturumluKullanici } from "@/lib/session";
import { KayitFormu } from "../kayit-formu";

export const metadata = { title: "Kaydı düzenle · mesailerim" };

async function Icerik({ params }: PageProps<"/panel/kayit/[id]">) {
  const userId = await oturumluKullanici();
  const { id } = await params;
  const kayit = await kayitGetir(userId, id);
  if (!kayit) notFound();

  return (
    <>
      <AyrilincaSifirla>
        <KayitFormu
          id={kayit.id}
          baslangicDegerleri={{
            tarih: kayit.workDate,
            baslangic: saatYaz(kayit.startMinute),
            bitis: saatYaz(kayit.endMinute),
            mola: String(kayit.breakMinutes),
            not: kayit.note ?? "",
          }}
          sablonlar={await sablonOzetleri(userId)}
        />
      </AyrilincaSifirla>
      <SilButonu
        id={kayit.id}
        silAction={kayitSil}
        etiket="Kaydı sil"
        soru="Bu kayıt silinsin mi? Geri alınamaz."
      />
    </>
  );
}

export default function KayitDuzenleSayfasi(
  props: PageProps<"/panel/kayit/[id]">,
) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <UstBaslik baslik="Kaydı düzenle" geri="/panel" />
      <Suspense>
        <Icerik {...props} />
      </Suspense>
    </main>
  );
}
