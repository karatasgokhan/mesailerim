"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Basit çizgi ikonlar (24×24, stroke).
const IKONLAR = {
  kayitlar: (
    <>
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </>
  ),
  ozet: <path d="M5 20V11M12 20V5M19 20v-6" />,
  sablonlar: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l2.5 2.5" />
    </>
  ),
  ayarlar: (
    <>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </>
  ),
};

const SEKMELER = [
  { href: "/panel", etiket: "Kayıtlar", ikon: IKONLAR.kayitlar },
  { href: "/panel/ozet", etiket: "Özet", ikon: IKONLAR.ozet },
  { href: "/panel/sablonlar", etiket: "Şablonlar", ikon: IKONLAR.sablonlar },
  { href: "/panel/ayarlar", etiket: "Ayarlar", ikon: IKONLAR.ayarlar },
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
              className="flex h-16 flex-col items-center justify-center gap-0.5 text-sm font-medium text-zinc-500 aria-[current=page]:text-amber-700 dark:text-zinc-400 dark:aria-[current=page]:text-amber-400"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {s.ikon}
              </svg>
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
