"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { entries } from "@/db/schema";
import {
  bugun,
  saattenDakika,
  sureYaz,
  tarihHatasi,
  tarihYaz,
  uuidMi,
} from "./mesai";
import { oturumluKullanici } from "./session";

export type FormSonucu = { hata: string; saat: string } | { mesaj: string };

function kimlik(form: FormData): string | null {
  const id = String(form.get("id") ?? "");
  return uuidMi(id) ? id : null;
}

/** Yeni kayıt ekler; formda "id" varsa o kaydı günceller. */
export async function kayitKaydet(
  _: FormSonucu | null,
  form: FormData,
): Promise<FormSonucu> {
  const userId = await oturumluKullanici();
  const workDate = String(form.get("tarih") ?? "");
  const saat = String(form.get("saat") ?? "");

  const tarihSorunu = tarihHatasi(workDate, bugun());
  if (tarihSorunu) return { hata: tarihSorunu, saat };
  const minutes = saattenDakika(saat);
  if (minutes === null) {
    return { hata: "Saati 0 ile 24 arasında gir (ör. 8 ya da 8,5).", saat };
  }

  if (form.has("id")) {
    const id = kimlik(form);
    const guncellenen = id
      ? await db
          .update(entries)
          .set({ workDate, minutes })
          .where(and(eq(entries.id, id), eq(entries.userId, userId)))
          .returning({ id: entries.id })
      : [];
    if (guncellenen.length === 0) {
      return { hata: "Kayıt bulunamadı. Silinmiş olabilir.", saat };
    }
    revalidatePath("/panel", "layout");
    redirect(`/panel?tarih=${workDate}`);
  }

  await db.insert(entries).values({ userId, workDate, minutes });
  revalidatePath("/panel", "layout");
  return { mesaj: `${tarihYaz(workDate)}: ${sureYaz(minutes)} eklendi.` };
}

export async function kayitSil(form: FormData): Promise<void> {
  const userId = await oturumluKullanici();
  const id = kimlik(form);
  const [silinen] = id
    ? await db
        .delete(entries)
        .where(and(eq(entries.id, id), eq(entries.userId, userId)))
        .returning({ workDate: entries.workDate })
    : [];
  revalidatePath("/panel", "layout");
  redirect(silinen ? `/panel?tarih=${silinen.workDate}` : "/panel");
}
