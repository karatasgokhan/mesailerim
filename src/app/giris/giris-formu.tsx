"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { ParolaAlani } from "@/components/parola-alani";
import { Alan, AnaButon, HataMesaji, MetinLink } from "@/components/ui";

export function GirisFormu() {
  const router = useRouter();
  const [hata, setHata] = useState<string | null>(null);
  const [bekliyor, setBekliyor] = useState(false);

  async function gonder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBekliyor(true);
    setHata(null);
    const { error } = await authClient.signIn.username({
      username: String(form.get("kullaniciAdi")).trim(),
      password: String(form.get("parola")),
    });
    if (error) {
      setHata(
        error.status === 429
          ? "Çok fazla deneme yaptın. Bir dakika bekleyip tekrar dene."
          : "Kullanıcı adı ya da parola hatalı.",
      );
      setBekliyor(false);
      return;
    }
    router.replace("/panel");
  }

  return (
    <form onSubmit={gonder} className="flex flex-col gap-4">
      {hata && <HataMesaji>{hata}</HataMesaji>}
      <Alan
        etiket="Kullanıcı adı"
        name="kullaniciAdi"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
      />
      <ParolaAlani
        etiket="Parola"
        name="parola"
        autoComplete="current-password"
      />
      <AnaButon type="submit" disabled={bekliyor}>
        {bekliyor ? "Giriş yapılıyor…" : "Giriş yap"}
      </AnaButon>
      <div className="flex flex-col items-start">
        <MetinLink href="/kayit">Hesabın yok mu? Hesap oluştur</MetinLink>
        <MetinLink href="/parola-sifirla">Parolamı unuttum</MetinLink>
      </div>
    </form>
  );
}
