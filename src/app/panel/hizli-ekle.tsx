"use client";

import { useActionState } from "react";
import { sablondanEkle } from "@/lib/mesai-islemleri";

/** Her şablon için bugüne tek dokunuşla kayıt ekleyen düğmeler. */
export function HizliEkle({
  sablonlar,
}: {
  sablonlar: { id: string; ad: string; saatler: string }[];
}) {
  const [sonuc, eylem, bekliyor] = useActionState(sablondanEkle, null);

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-medium">Bugüne hızlı ekle</h2>
      <div className="flex flex-wrap gap-2">
        {sablonlar.map((s) => (
          <form key={s.id} action={eylem}>
            <input type="hidden" name="id" value={s.id} />
            <button
              type="submit"
              disabled={bekliyor}
              className="flex h-14 flex-col items-start justify-center rounded-xl border border-zinc-300 px-4 text-left disabled:opacity-60 dark:border-zinc-700"
            >
              <span className="font-semibold">{s.ad}</span>
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                {s.saatler}
              </span>
            </button>
          </form>
        ))}
      </div>
      {sonuc && (
        <p
          role="status"
          className={
            sonuc.hata
              ? "text-red-700 dark:text-red-400"
              : "text-green-700 dark:text-green-400"
          }
        >
          {sonuc.mesaj}
        </p>
      )}
    </section>
  );
}
