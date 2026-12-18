import Link from "next/link";

export default function BulunamadiSayfasi() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">
        Sayfa bulunamadı
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Aradığın kayıt silinmiş ya da adres hatalı olabilir.
      </p>
      <Link
        href="/panel"
        className="flex h-14 items-center justify-center rounded-xl bg-zinc-900 text-lg font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        Kayıtlara dön
      </Link>
    </main>
  );
}
