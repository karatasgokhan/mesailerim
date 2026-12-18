import { KayitFormu } from "./kayit-formu";

export const metadata = { title: "Hesap oluştur · mesailerim" };

export default function KayitSayfasi() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Hesap oluştur</h1>
      <KayitFormu />
    </main>
  );
}
