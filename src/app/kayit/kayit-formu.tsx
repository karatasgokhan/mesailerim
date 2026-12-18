"use client";

import { useActionState } from "react";
import Link from "next/link";
import { kayitOl } from "@/lib/hesap-islemleri";
import { KurtarmaKoduKarti } from "@/components/kurtarma-kodu-karti";
import { ParolaAlani } from "@/components/parola-alani";
import { Alan, AnaButon, HataMesaji, MetinLink } from "@/components/ui";

export function KayitFormu() {
  const [sonuc, eylem, bekliyor] = useActionState(kayitOl, null);

  if (sonuc && "kod" in sonuc) {
    return (
      <KurtarmaKoduKarti
        kod={sonuc.kod}
        baslik="Hesabın hazır. Kurtarma kodun:"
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
        minLength={3}
        maxLength={30}
      />
      <p className="-mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        3-30 karakter. Harf, rakam, nokta ve alt çizgi. Türkçe karakter
        kullanma.
      </p>
      <ParolaAlani
        etiket="Parola"
        name="parola"
        autoComplete="new-password"
        minLength={8}
      />
      <ParolaAlani
        etiket="Parola (tekrar)"
        name="parolaTekrar"
        autoComplete="new-password"
        minLength={8}
      />
      <AnaButon type="submit" disabled={bekliyor}>
        {bekliyor ? "Hesap oluşturuluyor…" : "Hesap oluştur"}
      </AnaButon>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        E-posta ya da telefon istemiyoruz. Parolanı unutursan hesabına, kayıttan
        sonra göstereceğimiz kurtarma koduyla dönebilirsin. Hesap oluşturarak{" "}
        <Link
          href="/aydinlatma"
          className="font-medium underline underline-offset-4"
        >
          aydınlatma metnini
        </Link>{" "}
        okuduğunu kabul edersin.
      </p>
      <MetinLink href="/giris">Zaten hesabın var mı? Giriş yap</MetinLink>
    </form>
  );
}
