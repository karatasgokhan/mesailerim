"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

type Durum = "bos" | "gonderiliyor" | "gonderildi" | "hata";

export function GirisFormu() {
  const [email, setEmail] = useState("");
  const [durum, setDurum] = useState<Durum>("bos");

  async function gonder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setDurum("gonderiliyor");
    const { error } = await authClient.signIn.magicLink({
      email,
      callbackURL: "/panel",
      errorCallbackURL: "/giris?hata=1",
    });
    setDurum(error ? "hata" : "gonderildi");
  }

  if (durum === "gonderildi") {
    return (
      <div className="rounded-2xl bg-emerald-50 p-5 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
        <p className="text-lg font-medium">E-postanı kontrol et</p>
        <p className="mt-1">
          <strong>{email}</strong> adresine bir giriş bağlantısı gönderdik.
          Bağlantı 15 dakika geçerli.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={gonder} className="flex flex-col gap-3">
      <label htmlFor="email" className="text-base font-medium">
        E-posta adresin
      </label>
      <input
        id="email"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="h-14 rounded-xl border border-zinc-300 bg-white px-4 text-lg outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-100"
        placeholder="ornek@eposta.com"
      />
      <button
        type="submit"
        disabled={durum === "gonderiliyor"}
        className="h-14 rounded-xl bg-zinc-900 text-lg font-semibold text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {durum === "gonderiliyor" ? "Gönderiliyor…" : "Giriş bağlantısı gönder"}
      </button>
      {durum === "hata" && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          Bağlantı gönderilemedi. Biraz bekleyip tekrar dene.
        </p>
      )}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Parola yok. E-posta adresin yalnızca giriş bağlantısı göndermek ve
        hesabını tanımak için kullanılır.
      </p>
    </form>
  );
}
