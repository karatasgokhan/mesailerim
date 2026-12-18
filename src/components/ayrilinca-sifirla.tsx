"use client";

import { Fragment, useLayoutEffect, useState } from "react";

/**
 * Next.js sayfadan ayrılınca sayfayı gizler ama durumunu korur. Bu sarmalayıcı
 * gizlenme anında içeriği sıfırlar: forma geri dönen kullanıcı eski taslağı,
 * hata ya da başarı mesajını görmez.
 */
export function AyrilincaSifirla({ children }: { children: React.ReactNode }) {
  const [surum, setSurum] = useState(0);
  useLayoutEffect(() => () => setSurum((s) => s + 1), []);
  return <Fragment key={surum}>{children}</Fragment>;
}
