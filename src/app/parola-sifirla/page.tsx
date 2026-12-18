import { SifirlamaFormu } from "./sifirlama-formu";

export const metadata = { title: "Parolamı unuttum · mesailerim" };

export default function ParolaSifirlaSayfasi() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">
        Parolamı unuttum
      </h1>
      <SifirlamaFormu />
    </main>
  );
}
