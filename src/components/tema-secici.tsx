"use client";

import { useSyncExternalStore } from "react";
import { TEMA_ANAHTARI, type TemaTercihi } from "@/lib/tema";

const SECENEKLER: { deger: TemaTercihi; etiket: string }[] = [
  { deger: "sistem", etiket: "Sistem" },
  { deger: "acik", etiket: "Açık" },
  { deger: "koyu", etiket: "Koyu" },
];

const dinleyiciler = new Set<() => void>();

function oku(): TemaTercihi {
  try {
    const t = localStorage.getItem(TEMA_ANAHTARI);
    return t === "acik" || t === "koyu" ? t : "sistem";
  } catch {
    return "sistem";
  }
}

function yaz(t: TemaTercihi) {
  try {
    if (t === "sistem") localStorage.removeItem(TEMA_ANAHTARI);
    else localStorage.setItem(TEMA_ANAHTARI, t);
  } catch {}
  (window as unknown as { __temaUygula?: () => void }).__temaUygula?.();
  dinleyiciler.forEach((d) => d());
}

function abone(d: () => void) {
  dinleyiciler.add(d);
  return () => dinleyiciler.delete(d);
}

/** Açık / koyu / sistem tema seçimi; tercih yalnızca bu cihazda saklanır. */
export function TemaSecici() {
  const secili = useSyncExternalStore(abone, oku, () => null);

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-base font-medium">Tema</legend>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900">
        {SECENEKLER.map((s) => (
          <button
            key={s.deger}
            type="button"
            aria-pressed={secili === s.deger}
            onClick={() => yaz(s.deger)}
            className="h-11 rounded-lg font-medium text-zinc-600 aria-pressed:bg-white aria-pressed:text-zinc-900 aria-pressed:shadow-sm dark:text-zinc-400 dark:aria-pressed:bg-zinc-700 dark:aria-pressed:text-zinc-100"
          >
            {s.etiket}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
