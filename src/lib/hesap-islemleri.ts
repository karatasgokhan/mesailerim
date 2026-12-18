"use server";

import { randomUUID } from "node:crypto";
import { APIError } from "better-auth/api";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { account, user } from "@/db/schema";
import { auth } from "./auth";
import { kullaniciAdiHatasi, parolaHatasi } from "./dogrulama";
import { hizSiniriOlustur } from "./hiz-siniri";
import { kurtarmaKoduNormallestir, kurtarmaKoduUret } from "./kurtarma-kodu";

export type IslemSonucu =
  | { hata: string; kullaniciAdi?: string; kurtarmaKodu?: string }
  | { kod: string }
  | null;

const kayitSiniri = hizSiniriOlustur(60 * 60 * 1000, 5); // IP başına saatte 5 kayıt
const sifirlamaIpSiniri = hizSiniriOlustur(15 * 60 * 1000, 10);
const sifirlamaAdSiniri = hizSiniriOlustur(15 * 60 * 1000, 5);
const silmeSiniri = hizSiniriOlustur(15 * 60 * 1000, 5); // kullanıcı başına

const COK_DENEME = "Çok fazla deneme yaptın. Biraz bekleyip tekrar dene.";

function istemciIp(h: Headers): string {
  return (
    h.get("cf-connecting-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "bilinmiyor"
  );
}

async function kurtarmaKoduKaydet(userId: string): Promise<string> {
  const ctx = await auth.$context;
  const kod = kurtarmaKoduUret();
  const hash = await ctx.password.hash(kurtarmaKoduNormallestir(kod));
  await ctx.internalAdapter.updateUser(userId, { recoveryCodeHash: hash });
  return kod;
}

export async function kayitOl(
  _: IslemSonucu,
  form: FormData,
): Promise<IslemSonucu> {
  const kullaniciAdi = String(form.get("kullaniciAdi") ?? "").trim();
  const parola = String(form.get("parola") ?? "");
  const tekrar = String(form.get("parolaTekrar") ?? "");

  const hata = kullaniciAdiHatasi(kullaniciAdi) ?? parolaHatasi(parola, tekrar);
  if (hata) return { hata, kullaniciAdi };

  const h = await headers();
  if (!kayitSiniri(istemciIp(h))) return { hata: COK_DENEME, kullaniciAdi };

  try {
    const { user: yeni } = await auth.api.signUpEmail({
      body: {
        // Dışarıya kapalı iç adres; e-posta gönderilmez (.invalid ayrılmış alan adıdır).
        email: `${randomUUID()}@kullanici.invalid`,
        name: "",
        password: parola,
        username: kullaniciAdi,
      },
      headers: h,
    });
    return { kod: await kurtarmaKoduKaydet(yeni.id) };
  } catch (e) {
    if (e instanceof APIError && e.body?.code === "USERNAME_IS_ALREADY_TAKEN") {
      return {
        hata: "Bu kullanıcı adı alınmış, başka bir ad seç.",
        kullaniciAdi,
      };
    }
    throw e;
  }
}

export async function parolaSifirla(
  _: IslemSonucu,
  form: FormData,
): Promise<IslemSonucu> {
  const kullaniciAdi = String(form.get("kullaniciAdi") ?? "")
    .trim()
    .toLowerCase();
  const kurtarmaKodu = String(form.get("kurtarmaKodu") ?? "").trim();
  const kod = kurtarmaKoduNormallestir(kurtarmaKodu);
  const alanlar = { kullaniciAdi, kurtarmaKodu };
  const parola = String(form.get("parola") ?? "");
  const tekrar = String(form.get("parolaTekrar") ?? "");

  const parolaSorunu = parolaHatasi(parola, tekrar);
  if (parolaSorunu) return { hata: parolaSorunu, ...alanlar };

  const h = await headers();
  if (!sifirlamaIpSiniri(istemciIp(h)) || !sifirlamaAdSiniri(kullaniciAdi)) {
    return { hata: COK_DENEME, ...alanlar };
  }

  const [bulunan] = await db
    .select({ id: user.id, recoveryCodeHash: user.recoveryCodeHash })
    .from(user)
    .where(eq(user.username, kullaniciAdi))
    .limit(1);

  const ctx = await auth.$context;
  let gecerli = false;
  if (bulunan?.recoveryCodeHash) {
    gecerli = await ctx.password.verify({
      hash: bulunan.recoveryCodeHash,
      password: kod,
    });
  } else {
    // Kullanıcı yokken de aynı süreyi harca; kullanıcı adının var olup olmadığı anlaşılmasın.
    await ctx.password.hash(kod);
  }
  if (!bulunan || !gecerli) {
    return { hata: "Kullanıcı adı ya da kurtarma kodu hatalı.", ...alanlar };
  }

  await ctx.internalAdapter.updatePassword(
    bulunan.id,
    await ctx.password.hash(parola),
  );
  await ctx.internalAdapter.deleteUserSessions(bulunan.id);
  const yeniKod = await kurtarmaKoduKaydet(bulunan.id);
  await auth.api.signInUsername({
    body: { username: kullaniciAdi, password: parola },
    headers: h,
  });
  return { kod: yeniKod };
}

export type SilmeSonucu = { hata: string } | null;

/** Parolayı doğrulayıp kullanıcıyı ve bütün verilerini kalıcı olarak siler. */
export async function hesabiSil(
  _: SilmeSonucu,
  form: FormData,
): Promise<SilmeSonucu> {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h });
  if (!session) redirect("/giris");
  const userId = session.user.id;

  if (form.get("onay") !== "evet") {
    return { hata: "Silmeyi onaylamak için kutucuğu işaretle." };
  }
  if (!silmeSiniri(userId)) return { hata: COK_DENEME };

  const [hesap] = await db
    .select({ password: account.password })
    .from(account)
    .where(
      and(eq(account.userId, userId), eq(account.providerId, "credential")),
    )
    .limit(1);
  const ctx = await auth.$context;
  const dogru =
    !!hesap?.password &&
    (await ctx.password.verify({
      hash: hesap.password,
      password: String(form.get("parola") ?? ""),
    }));
  if (!dogru) return { hata: "Parola hatalı." };

  // Önce çerezi temizle, sonra kullanıcıyı sil; oturum, hesap, kayıtlar,
  // şablonlar ve ayarlar veritabanında zincirleme silinir.
  await auth.api.signOut({ headers: h });
  await db.delete(user).where(eq(user.id, userId));
  redirect("/hesap-silindi");
}
