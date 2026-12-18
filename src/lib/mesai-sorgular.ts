import { and, asc, between, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { entries, settings, shiftTemplates } from "@/db/schema";
import {
  VARSAYILAN_KULLANICI_AYARLARI,
  type KullaniciAyarlari,
} from "./ayarlar";
import { saatYaz, uuidMi } from "./mesai";

// Bütün sorgular kullanıcı kimliğiyle sınırlıdır; kimse başkasının kaydını göremez.

export function kayitlariGetir(userId: string, ilk: string, son: string) {
  return db
    .select()
    .from(entries)
    .where(and(eq(entries.userId, userId), between(entries.workDate, ilk, son)))
    .orderBy(desc(entries.workDate), desc(entries.startMinute));
}

export async function kayitGetir(userId: string, id: string) {
  if (!uuidMi(id)) return null;
  const [kayit] = await db
    .select()
    .from(entries)
    .where(and(eq(entries.id, id), eq(entries.userId, userId)))
    .limit(1);
  return kayit ?? null;
}

export function sablonlariGetir(userId: string) {
  return db
    .select()
    .from(shiftTemplates)
    .where(eq(shiftTemplates.userId, userId))
    .orderBy(asc(shiftTemplates.startMinute), asc(shiftTemplates.name));
}

export async function sablonGetir(userId: string, id: string) {
  if (!uuidMi(id)) return null;
  const [sablon] = await db
    .select()
    .from(shiftTemplates)
    .where(and(eq(shiftTemplates.id, id), eq(shiftTemplates.userId, userId)))
    .limit(1);
  return sablon ?? null;
}

/** Formlarda kullanılmak üzere şablonlar, saatler "HH:MM" metni olarak. */
export async function sablonOzetleri(userId: string) {
  const sablonlar = await sablonlariGetir(userId);
  return sablonlar.map((s) => ({
    id: s.id,
    ad: s.name,
    baslangic: saatYaz(s.startMinute),
    bitis: saatYaz(s.endMinute),
    mola: String(s.breakMinutes),
  }));
}

export async function ayarlariGetir(
  userId: string,
): Promise<KullaniciAyarlari> {
  const [satir] = await db
    .select()
    .from(settings)
    .where(eq(settings.userId, userId))
    .limit(1);
  if (!satir) return VARSAYILAN_KULLANICI_AYARLARI;
  return {
    ayarlar: {
      haftalikEsikDakika: satir.weeklyThresholdMinutes,
      fazlaMesaiCarpani: satir.overtimeMultiplier,
      haftaTatiliCarpani: satir.weeklyRestMultiplier,
      resmiTatilCarpani: satir.holidayMultiplier,
      haftaTatiliGunu: satir.weeklyRestDay,
    },
    saatUcreti: satir.hourlyWage,
  };
}
