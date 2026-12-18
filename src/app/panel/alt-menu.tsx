"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SEKMELER = [
  { href: "/panel", etiket: "Kayıtlar" },
  { href: "/panel/ozet", etiket: "Özet" },
  { href: "/panel/sablonlar", etiket: "Şablonlar" },
  { href: "/panel/ayarlar", etiket: "Ayarlar" },
];

function aktifMi(yol: string | null, href: string) {
  if (yol === null) return false;
  return href === "/panel"
    ? yol === "/panel" || yol.startsWith("/panel/kayit")
    : yol.startsWith(href);
}

function Menu({ yol }: { yol: string | null }) {
  return (
    <nav
      aria-label="Ana menü"
      className="fixed inset-x-0 bottom-0 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95"
    >
      <ul className="mx-auto flex max-w-md">
        {SEKMELER.map((s) => (
          <li key={s.href} className="flex-1">
            <Link
              href={s.href}
              aria-current={aktifMi(yol, s.href) ? "page" : undefined}
              className="flex h-16 items-center justify-center text-base font-medium text-zinc-500 aria-[current=page]:text-zinc-900 dark:text-zinc-400 dark:aria-[current=page]:text-zinc-100"
            >
              {s.etiket}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function AktifMenu() {
  return <Menu yol={usePathname()} />;
}

export function AltMenu() {
  // Dinamik sayfalarda adres ancak istek anında bilinir; o ana kadar
  // menü seçili sekme olmadan gösterilir.
  return (
    <Suspense fallback={<Menu yol={null} />}>
      <AktifMenu />
    </Suspense>
  );
}
