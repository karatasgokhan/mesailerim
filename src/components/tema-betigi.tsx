"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { TEMA_BETIGI } from "@/lib/tema";

/** Tema betiğini ilk HTML'e bir kez ekler; sayfa boyanmadan tema uygulanır. */
export function TemaBetigi() {
  const eklendi = useRef(false);
  useServerInsertedHTML(() => {
    if (eklendi.current) return null;
    eklendi.current = true;
    return <script dangerouslySetInnerHTML={{ __html: TEMA_BETIGI }} />;
  });
  return null;
}
