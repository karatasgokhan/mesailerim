import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">mesailerim</h1>
      <p className="text-lg text-zinc-600 dark:text-zinc-400">
        Mesai saatini gir; gün, hafta ve ay toplamını gör.
      </p>
      <Link
        href="/kayit"
        className="flex h-14 items-center justify-center rounded-xl bg-zinc-900 text-lg font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        Hesap oluştur
      </Link>
      <Link
        href="/giris"
        className="flex h-14 items-center justify-center rounded-xl border border-zinc-300 text-lg font-semibold dark:border-zinc-700"
      >
        Giriş yap
      </Link>
      <Link
        href="/aydinlatma"
        className="py-2 text-center text-sm text-zinc-600 underline underline-offset-4 dark:text-zinc-400"
      >
        Kişisel verilerin korunması
      </Link>
    </main>
  );
}
