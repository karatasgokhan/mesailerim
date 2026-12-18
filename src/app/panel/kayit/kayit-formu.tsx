"use client";

import { useActionState, useState } from "react";
import { Alan, AnaButon, HataMesaji, Kisayol } from "@/components/ui";
import {
  VardiyaAlanlari,
  type VardiyaDegerleri,
} from "@/components/vardiya-alanlari";
import { kayitKaydet } from "@/lib/mesai-islemleri";
import { bugun, gunEkle, NOT_EN_UZUN } from "@/lib/mesai";

export type SablonOzeti = { id: string; ad: string } & VardiyaDegerleri;

export function KayitFormu({
  id,
  baslangicDegerleri,
  sablonlar,
}: {
  id?: string;
  baslangicDegerleri: VardiyaDegerleri & { tarih: string; not: string };
  sablonlar: SablonOzeti[];
}) {
  const [sonuc, eylem, bekliyor] = useActionState(kayitKaydet, null);
  const [vardiya, setVardiya] = useState<VardiyaDegerleri>(baslangicDegerleri);
  const onceki = sonuc?.alanlar;
  const [tarih, setTarih] = useState(baslangicDegerleri.tarih);
  const bugunTarih = bugun();
  const dun = gunEkle(bugunTarih, -1);

  return (
    <form action={eylem} className="flex flex-col gap-4">
      {id && <input type="hidden" name="id" value={id} />}
      {sonuc && <HataMesaji>{sonuc.hata}</HataMesaji>}

      {sablonlar.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-base font-medium">
            Şablondan doldur
          </legend>
          <div className="flex flex-wrap gap-2">
            {sablonlar.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() =>
                  setVardiya({
                    baslangic: s.baslangic,
                    bitis: s.bitis,
                    mola: s.mola,
                  })
                }
                className="h-11 rounded-full border border-zinc-300 px-4 font-medium dark:border-zinc-700"
              >
                {s.ad}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <Alan
        etiket="Tarih"
        name="tarih"
        type="date"
        value={tarih}
        onChange={(e) => setTarih(e.target.value)}
      />
      <div
        className="-mt-2 flex gap-2"
        role="group"
        aria-label="Hazır tarihler"
      >
        <Kisayol
          secili={tarih === bugunTarih}
          onClick={() => setTarih(bugunTarih)}
        >
          Bugün
        </Kisayol>
        <Kisayol secili={tarih === dun} onClick={() => setTarih(dun)}>
          Dün
        </Kisayol>
      </div>
      <VardiyaAlanlari degerler={vardiya} degistir={setVardiya} />
      <Alan
        etiket="Not (isteğe bağlı)"
        name="not"
        required={false}
        maxLength={NOT_EN_UZUN}
        defaultValue={onceki?.not ?? baslangicDegerleri.not}
      />
      <AnaButon type="submit" disabled={bekliyor}>
        {bekliyor ? "Kaydediliyor…" : "Kaydet"}
      </AnaButon>
    </form>
  );
}
