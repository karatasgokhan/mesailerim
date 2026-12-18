"use client";

import { useActionState } from "react";
import { ParolaAlani } from "@/components/parola-alani";
import { HataMesaji } from "@/components/ui";
import { hesabiSil } from "@/lib/hesap-islemleri";

export function SilmeFormu() {
  const [sonuc, eylem, bekliyor] = useActionState(hesabiSil, null);

  return (
    <form action={eylem} className="flex flex-col gap-4">
      {sonuc && <HataMesaji>{sonuc.hata}</HataMesaji>}
      <ParolaAlani
        etiket="Parolan"
        name="parola"
        autoComplete="current-password"
      />
      <label className="flex items-start gap-3 text-base">
        <input
          type="checkbox"
          name="onay"
          value="evet"
          required
          className="mt-1 h-5 w-5 shrink-0"
        />
        Hesabımın ve bütün kayıtlarımın kalıcı olarak silineceğini, geri
        alınamayacağını anlıyorum.
      </label>
      <button
        type="submit"
        disabled={bekliyor}
        className="h-14 rounded-xl bg-red-700 text-lg font-semibold text-white disabled:opacity-60"
      >
        {bekliyor ? "Siliniyor…" : "Hesabımı kalıcı olarak sil"}
      </button>
    </form>
  );
}
