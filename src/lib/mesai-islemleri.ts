"use server";

import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { entries, settings, shiftTemplates } from "@/db/schema";
import { ayarlarDogrula } from "./ayarlar";
import {
  bugun,
  notTemizle,
  SABLON_ADI_EN_UZUN,
  tarihHatasi,
  uuidMi,
  vardiyaDogrula,
} from "./mesai";
import { oturumluKullanici } from "./session";

export type FormSonucu = {
  hata: string;
  alanlar: Record<string, string>;
} | null;

const EN_FAZLA_SABLON = 20;

function alanlariAl<A extends string>(
  form: FormData,
  adlar: A[],
): Record<A, string> {
  return Object.fromEntries(
    adlar.map((a) => [a, String(form.get(a) ?? "")]),
  ) as Record<A, string>;
}

function kimlik(form: FormData): string | null {
  const id = String(form.get("id") ?? "");
  return uuidMi(id) ? id : null;
}

function yenile() {
  revalidatePath("/panel", "layout");
}

export async function kayitKaydet(
  _: FormSonucu,
  form: FormData,
): Promise<FormSonucu> {
  const userId = await oturumluKullanici();
  const alanlar = alanlariAl(form, [
    "tarih",
    "baslangic",
    "bitis",
    "mola",
    "not",
  ]);

  const tarihSorunu = tarihHatasi(alanlar.tarih, bugun());
  if (tarihSorunu) return { hata: tarihSorunu, alanlar };
  const sonuc = vardiyaDogrula(alanlar);
  if ("hata" in sonuc) return { hata: sonuc.hata, alanlar };

  const veri = {
    workDate: alanlar.tarih,
    ...sonuc.vardiya,
    note: notTemizle(alanlar.not),
  };

  if (form.has("id")) {
    const id = kimlik(form);
    const guncellenen = id
      ? await db
          .update(entries)
          .set(veri)
          .where(and(eq(entries.id, id), eq(entries.userId, userId)))
          .returning({ id: entries.id })
      : [];
    if (guncellenen.length === 0) {
      return { hata: "Kayıt bulunamadı. Silinmiş olabilir.", alanlar };
    }
  } else {
    await db.insert(entries).values({ userId, ...veri });
  }

  yenile();
  redirect(`/panel?ay=${alanlar.tarih.slice(0, 7)}`);
}

export async function kayitSil(form: FormData): Promise<void> {
  const userId = await oturumluKullanici();
  const id = kimlik(form);
  let ay = "";
  if (id) {
    const [silinen] = await db
      .delete(entries)
      .where(and(eq(entries.id, id), eq(entries.userId, userId)))
      .returning({ workDate: entries.workDate });
    if (silinen) ay = silinen.workDate.slice(0, 7);
  }
  yenile();
  redirect(ay ? `/panel?ay=${ay}` : "/panel");
}

export async function sablonKaydet(
  _: FormSonucu,
  form: FormData,
): Promise<FormSonucu> {
  const userId = await oturumluKullanici();
  const alanlar = alanlariAl(form, ["ad", "baslangic", "bitis", "mola"]);

  const name = alanlar.ad.trim();
  if (!name) return { hata: "Şablona bir ad ver.", alanlar };
  if (name.length > SABLON_ADI_EN_UZUN) {
    return {
      hata: `Ad en fazla ${SABLON_ADI_EN_UZUN} karakter olabilir.`,
      alanlar,
    };
  }
  const sonuc = vardiyaDogrula(alanlar);
  if ("hata" in sonuc) return { hata: sonuc.hata, alanlar };
  const veri = { name, ...sonuc.vardiya };

  if (form.has("id")) {
    const id = kimlik(form);
    const guncellenen = id
      ? await db
          .update(shiftTemplates)
          .set(veri)
          .where(
            and(eq(shiftTemplates.id, id), eq(shiftTemplates.userId, userId)),
          )
          .returning({ id: shiftTemplates.id })
      : [];
    if (guncellenen.length === 0) {
      return { hata: "Şablon bulunamadı. Silinmiş olabilir.", alanlar };
    }
  } else {
    const [{ adet }] = await db
      .select({ adet: count() })
      .from(shiftTemplates)
      .where(eq(shiftTemplates.userId, userId));
    if (adet >= EN_FAZLA_SABLON) {
      return {
        hata: `En fazla ${EN_FAZLA_SABLON} şablon ekleyebilirsin.`,
        alanlar,
      };
    }
    await db.insert(shiftTemplates).values({ userId, ...veri });
  }

  yenile();
  redirect("/panel/sablonlar");
}

export async function sablonSil(form: FormData): Promise<void> {
  const userId = await oturumluKullanici();
  const id = kimlik(form);
  if (id) {
    await db
      .delete(shiftTemplates)
      .where(and(eq(shiftTemplates.id, id), eq(shiftTemplates.userId, userId)));
  }
  yenile();
  redirect("/panel/sablonlar");
}

export type HizliEklemeSonucu = { mesaj: string; hata?: boolean } | null;

/** Şablondaki saatlerle bugüne kayıt ekler. */
export async function sablondanEkle(
  _: HizliEklemeSonucu,
  form: FormData,
): Promise<HizliEklemeSonucu> {
  const userId = await oturumluKullanici();
  const id = kimlik(form);
  const [sablon] = id
    ? await db
        .select()
        .from(shiftTemplates)
        .where(
          and(eq(shiftTemplates.id, id), eq(shiftTemplates.userId, userId)),
        )
        .limit(1)
    : [];
  if (!sablon) return { mesaj: "Şablon bulunamadı.", hata: true };

  await db.insert(entries).values({
    userId,
    workDate: bugun(),
    startMinute: sablon.startMinute,
    endMinute: sablon.endMinute,
    breakMinutes: sablon.breakMinutes,
  });
  yenile();
  return { mesaj: `Bugüne "${sablon.name}" kaydı eklendi.` };
}

export type AyarSonucu =
  | { hata: string; alanlar: Record<string, string> }
  | { kaydedildi: true }
  | null;

export async function ayarlariKaydet(
  _: AyarSonucu,
  form: FormData,
): Promise<AyarSonucu> {
  const userId = await oturumluKullanici();
  const alanlar = alanlariAl(form, [
    "esik",
    "fazlaMesai",
    "haftaTatili",
    "resmiTatil",
    "tatilGunu",
    "ucret",
  ]);
  const sonuc = ayarlarDogrula(alanlar);
  if ("hata" in sonuc) return { hata: sonuc.hata, alanlar };

  const { ayarlar, saatUcreti } = sonuc;
  const veri = {
    weeklyThresholdMinutes: ayarlar.haftalikEsikDakika,
    overtimeMultiplier: ayarlar.fazlaMesaiCarpani,
    weeklyRestMultiplier: ayarlar.haftaTatiliCarpani,
    holidayMultiplier: ayarlar.resmiTatilCarpani,
    weeklyRestDay: ayarlar.haftaTatiliGunu,
    hourlyWage: saatUcreti,
  };
  await db
    .insert(settings)
    .values({ userId, ...veri })
    .onConflictDoUpdate({ target: settings.userId, set: veri });

  yenile();
  return { kaydedildi: true };
}
