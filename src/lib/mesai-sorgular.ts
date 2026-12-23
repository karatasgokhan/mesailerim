import { and, between, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { entries } from "@/db/schema";
import { uuidMi } from "./mesai";

// Bütün sorgular kullanıcı kimliğiyle sınırlıdır; kimse başkasının kaydını göremez.

export function kayitlariGetir(userId: string, ilk: string, son: string) {
  return db
    .select()
    .from(entries)
    .where(and(eq(entries.userId, userId), between(entries.workDate, ilk, son)))
    .orderBy(desc(entries.workDate), desc(entries.createdAt));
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
