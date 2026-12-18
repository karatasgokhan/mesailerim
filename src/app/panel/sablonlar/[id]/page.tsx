import { Suspense } from "react";
import { AyrilincaSifirla } from "@/components/ayrilinca-sifirla";
import { notFound } from "next/navigation";
import { SilButonu } from "@/components/sil-butonu";
import { UstBaslik } from "@/components/ust-baslik";
import { saatYaz } from "@/lib/mesai";
import { sablonSil } from "@/lib/mesai-islemleri";
import { sablonGetir } from "@/lib/mesai-sorgular";
import { oturumluKullanici } from "@/lib/session";
import { SablonFormu } from "../sablon-formu";

export const metadata = { title: "Şablonu düzenle · mesailerim" };

async function Icerik({ params }: PageProps<"/panel/sablonlar/[id]">) {
  const userId = await oturumluKullanici();
  const { id } = await params;
  const sablon = await sablonGetir(userId, id);
  if (!sablon) notFound();

  return (
    <>
      <AyrilincaSifirla>
        <SablonFormu
          id={sablon.id}
          baslangicDegerleri={{
            ad: sablon.name,
            baslangic: saatYaz(sablon.startMinute),
            bitis: saatYaz(sablon.endMinute),
            mola: String(sablon.breakMinutes),
          }}
        />
      </AyrilincaSifirla>
      <SilButonu
        id={sablon.id}
        silAction={sablonSil}
        etiket="Şablonu sil"
        soru="Bu şablon silinsin mi? Bu şablonla girdiğin kayıtlar silinmez."
      />
    </>
  );
}

export default function SablonDuzenleSayfasi(
  props: PageProps<"/panel/sablonlar/[id]">,
) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <UstBaslik baslik="Şablonu düzenle" geri="/panel/sablonlar" />
      <Suspense>
        <Icerik {...props} />
      </Suspense>
    </main>
  );
}
