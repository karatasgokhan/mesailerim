import { AyrilincaSifirla } from "@/components/ayrilinca-sifirla";
import { UstBaslik } from "@/components/ust-baslik";
import { SilmeFormu } from "./silme-formu";

export const metadata = { title: "Hesabı sil · mesailerim" };

export default function HesabiSilSayfasi() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <UstBaslik baslik="Hesabı sil" geri="/panel/ayarlar" />
      <p className="text-zinc-700 dark:text-zinc-300">
        Kullanıcı adın, parolan, kurtarma kodun, bütün mesai kayıtların,
        şablonların ve ayarların hemen ve kalıcı olarak silinir.
      </p>
      <AyrilincaSifirla>
        <SilmeFormu />
      </AyrilincaSifirla>
    </main>
  );
}
