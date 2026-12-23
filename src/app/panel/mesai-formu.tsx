"use client";

import { useActionState, useState } from "react";
import { Alan, AnaButon, HataMesaji, Kisayol } from "@/components/ui";
import { gunEkle } from "@/lib/mesai";
import { kayitKaydet } from "@/lib/mesai-islemleri";

/** Tarih + saat formu; `id` verilirse var olan kaydı düzenler. */
export function MesaiFormu({
  id,
  bugun,
  ilkTarih = bugun,
  ilkSaat = "",
}: {
  id?: string;
  bugun: string;
  ilkTarih?: string;
  ilkSaat?: string;
}) {
  const [sonuc, eylem, bekliyor] = useActionState(kayitKaydet, null);
  const [tarih, setTarih] = useState(ilkTarih);
  const dun = gunEkle(bugun, -1);

  return (
    <form action={eylem} className="flex flex-col gap-4">
      {id && <input type="hidden" name="id" value={id} />}
      {sonuc && "hata" in sonuc && <HataMesaji>{sonuc.hata}</HataMesaji>}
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
        <Kisayol secili={tarih === bugun} onClick={() => setTarih(bugun)}>
          Bugün
        </Kisayol>
        <Kisayol secili={tarih === dun} onClick={() => setTarih(dun)}>
          Dün
        </Kisayol>
      </div>
      <Alan
        etiket="Kaç saat mesai?"
        name="saat"
        inputMode="decimal"
        autoComplete="off"
        placeholder="Örn. 8 ya da 8,5"
        defaultValue={sonuc && "hata" in sonuc ? sonuc.saat : ilkSaat}
      />
      <AnaButon type="submit" disabled={bekliyor}>
        {bekliyor ? "Kaydediliyor…" : "Kaydet"}
      </AnaButon>
      {sonuc && "mesaj" in sonuc && (
        <p role="status" className="text-green-700 dark:text-green-400">
          {sonuc.mesaj}
        </p>
      )}
    </form>
  );
}
