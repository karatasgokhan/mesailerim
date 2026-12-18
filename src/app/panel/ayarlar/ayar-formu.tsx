"use client";

import { useActionState } from "react";
import { Alan, AnaButon, HataMesaji } from "@/components/ui";
import { GUNLER } from "@/lib/ayarlar";
import { ayarlariKaydet } from "@/lib/mesai-islemleri";

export type AyarDegerleri = {
  esik: string;
  fazlaMesai: string;
  haftaTatili: string;
  resmiTatil: string;
  tatilGunu: string;
  ucret: string;
};

export function AyarFormu({ degerler }: { degerler: AyarDegerleri }) {
  const [sonuc, eylem, bekliyor] = useActionState(ayarlariKaydet, null);
  const d = sonuc && "alanlar" in sonuc ? sonuc.alanlar : degerler;

  return (
    <form action={eylem} className="flex flex-col gap-4">
      {sonuc && "hata" in sonuc && <HataMesaji>{sonuc.hata}</HataMesaji>}
      <Alan
        etiket="Haftalık çalışma süresi (saat)"
        name="esik"
        inputMode="decimal"
        defaultValue={d.esik}
      />
      <p className="-mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Bu süreyi aşan çalışma fazla mesai sayılır. Kanuni üst sınır 45 saat.
      </p>
      <div className="grid grid-cols-3 gap-3">
        <Alan
          etiket="Fazla mesai ×"
          name="fazlaMesai"
          inputMode="decimal"
          defaultValue={d.fazlaMesai}
        />
        <Alan
          etiket="Hafta tatili ×"
          name="haftaTatili"
          inputMode="decimal"
          defaultValue={d.haftaTatili}
        />
        <Alan
          etiket="Resmi tatil ×"
          name="resmiTatil"
          inputMode="decimal"
          defaultValue={d.resmiTatil}
        />
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-base font-medium">Hafta tatili günü</span>
        <select
          name="tatilGunu"
          defaultValue={d.tatilGunu}
          className="h-14 rounded-xl border border-zinc-300 bg-white px-4 text-lg dark:border-zinc-700 dark:bg-zinc-900"
        >
          {[1, 2, 3, 4, 5, 6, 0].map((g) => (
            <option key={g} value={g}>
              {GUNLER[g]}
            </option>
          ))}
        </select>
      </label>
      <Alan
        etiket="Brüt saat ücreti (TL, isteğe bağlı)"
        name="ucret"
        inputMode="decimal"
        required={false}
        placeholder="Örn. 150"
        defaultValue={d.ucret}
      />
      <p className="-mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Girersen özet ekranında tahmini brüt kazanç da gösterilir. Boş
        bırakabilirsin.
      </p>
      <AnaButon type="submit" disabled={bekliyor}>
        {bekliyor ? "Kaydediliyor…" : "Kaydet"}
      </AnaButon>
      {sonuc && "kaydedildi" in sonuc && (
        <p role="status" className="text-green-700 dark:text-green-400">
          Ayarlar kaydedildi.
        </p>
      )}
    </form>
  );
}
