"use client";

import { useActionState, useState } from "react";
import { Alan, AnaButon, HataMesaji } from "@/components/ui";
import {
  VardiyaAlanlari,
  type VardiyaDegerleri,
} from "@/components/vardiya-alanlari";
import { SABLON_ADI_EN_UZUN } from "@/lib/mesai";
import { sablonKaydet } from "@/lib/mesai-islemleri";

export function SablonFormu({
  id,
  baslangicDegerleri,
}: {
  id?: string;
  baslangicDegerleri: VardiyaDegerleri & { ad: string };
}) {
  const [sonuc, eylem, bekliyor] = useActionState(sablonKaydet, null);
  const [vardiya, setVardiya] = useState<VardiyaDegerleri>(baslangicDegerleri);

  return (
    <form action={eylem} className="flex flex-col gap-4">
      {id && <input type="hidden" name="id" value={id} />}
      {sonuc && <HataMesaji>{sonuc.hata}</HataMesaji>}
      <Alan
        etiket="Şablon adı"
        name="ad"
        placeholder="Örn. Sabah vardiyası"
        maxLength={SABLON_ADI_EN_UZUN}
        defaultValue={sonuc?.alanlar.ad ?? baslangicDegerleri.ad}
      />
      <VardiyaAlanlari degerler={vardiya} degistir={setVardiya} />
      <AnaButon type="submit" disabled={bekliyor}>
        {bekliyor ? "Kaydediliyor…" : id ? "Kaydet" : "Şablon ekle"}
      </AnaButon>
    </form>
  );
}
