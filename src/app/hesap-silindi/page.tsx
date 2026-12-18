import Link from "next/link";

export const metadata = { title: "Hesap silindi · mesailerim" };

export default function HesapSilindiSayfasi() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Hesabın silindi</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Hesabın ve bütün verilerin silindi. mesailerim&apos;i kullandığın için
        teşekkürler.
      </p>
      <Link
        href="/"
        className="flex h-14 items-center justify-center rounded-xl border border-zinc-300 text-lg font-semibold dark:border-zinc-700"
      >
        Ana sayfa
      </Link>
    </main>
  );
}
