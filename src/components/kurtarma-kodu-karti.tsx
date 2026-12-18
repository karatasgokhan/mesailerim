"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnaButon } from "./ui";

export function KurtarmaKoduKarti({
  kod,
  baslik,
}: {
  kod: string;
  baslik: string;
}) {
  const router = useRouter();
  const [kaydettim, setKaydettim] = useState(false);
  const [kopyalandi, setKopyalandi] = useState(false);

  async function kopyala() {
    try {
      await navigator.clipboard.writeText(kod);
      setKopyalandi(true);
    } catch {
      // Pano erişimi yoksa kullanıcı kodu elle yazar.
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{baslik}</h2>
      <p>
        Parolanı unutursan hesabına <strong>yalnızca bu kodla</strong> geri
        dönebilirsin. Not al ya da ekran görüntüsünü al. Bu kod bir daha
        gösterilmeyecek.
      </p>
      <p className="rounded-xl bg-amber-50 p-5 text-center font-mono text-2xl font-bold tracking-widest text-amber-950 select-all dark:bg-amber-950 dark:text-amber-100">
        {kod}
      </p>
      <button
        type="button"
        onClick={kopyala}
        className="h-12 rounded-xl border border-zinc-300 font-medium dark:border-zinc-700"
      >
        {kopyalandi ? "Kopyalandı" : "Kodu kopyala"}
      </button>
      <label className="flex items-center gap-3 py-2 text-base">
        <input
          type="checkbox"
          checked={kaydettim}
          onChange={(e) => setKaydettim(e.target.checked)}
          className="size-6"
        />
        Kodu güvenli bir yere kaydettim
      </label>
      <AnaButon disabled={!kaydettim} onClick={() => router.replace("/panel")}>
        Devam et
      </AnaButon>
    </div>
  );
}
