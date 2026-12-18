"use client";

import { useActionState } from "react";
import { parolaSifirla } from "@/lib/hesap-islemleri";
import { KurtarmaKoduKarti } from "@/components/kurtarma-kodu-karti";
import { ParolaAlani } from "@/components/parola-alani";
import { Alan, AnaButon, HataMesaji, MetinLink } from "@/components/ui";

export function SifirlamaFormu() {
  const [sonuc, eylem, bekliyor] = useActionState(parolaSifirla, null);

  if (sonuc && "kod" in sonuc) {
    return (
      <KurtarmaKoduKarti
        kod={sonuc.kod}
        baslik="Parolan değişti. Eski kurtarma kodun artık geçersiz; yeni kodun:"
      />
    );
  }

  const onceki = sonuc && "hata" in sonuc ? sonuc : null;

  return (
    <form action={eylem} className="flex flex-col gap-4">
      {onceki && <HataMesaji>{onceki.hata}</HataMesaji>}
      <Alan
        etiket="Kullanıcı adı"
        name="kullaniciAdi"
        defaultValue={onceki?.kullaniciAdi}
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
      />
      <Alan
        etiket="Kurtarma kodu"
        name="kurtarmaKodu"
        defaultValue={onceki?.kurtarmaKodu}
        autoComplete="off"
        autoCapitalize="characters"
        autoCorrect="off"
        placeholder="XXXX-XXXX-XXXX"
      />
      <ParolaAlani
        etiket="Yeni parola"
        name="parola"
        autoComplete="new-password"
        minLength={8}
      />
      <ParolaAlani
        etiket="Yeni parola (tekrar)"
        name="parolaTekrar"
        autoComplete="new-password"
        minLength={8}
      />
      <AnaButon type="submit" disabled={bekliyor}>
        {bekliyor ? "Değiştiriliyor…" : "Parolayı değiştir"}
      </AnaButon>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Kurtarma kodunu da kaybettiysen hesabına erişim kurtarılamaz; yeni bir
        hesap oluşturabilirsin.
      </p>
      <MetinLink href="/giris">Giriş sayfasına dön</MetinLink>
    </form>
  );
}
