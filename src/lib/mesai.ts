// Mesai kayıtları için saf yardımcılar. Saatler gün başından dakika olarak tutulur.

export const GUN_DAKIKA = 24 * 60;
export const EN_UZUN_MOLA = 600;
export const NOT_EN_UZUN = 200;
export const SABLON_ADI_EN_UZUN = 40;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function uuidMi(metin: string): boolean {
  return UUID.test(metin);
}

export type Vardiya = {
  startMinute: number;
  endMinute: number;
  breakMinutes: number;
};

/** "08:30" → 510. Geçersizse null. */
export function saatCoz(metin: string): number | null {
  const eslesme = /^(\d{1,2}):(\d{2})$/.exec(metin.trim());
  if (!eslesme) return null;
  const saat = Number(eslesme[1]);
  const dakika = Number(eslesme[2]);
  if (saat > 23 || dakika > 59) return null;
  return saat * 60 + dakika;
}

/** 510 → "08:30" */
export function saatYaz(dakika: number): string {
  const s = Math.floor(dakika / 60);
  const d = dakika % 60;
  return `${String(s).padStart(2, "0")}:${String(d).padStart(2, "0")}`;
}

/** Başlangıçtan bitişe geçen süre; bitiş daha küçükse ertesi güne taşar. */
export function aralikDakika(baslangic: number, bitis: number): number {
  return (bitis - baslangic + GUN_DAKIKA) % GUN_DAKIKA;
}

export function geceyeTasar(v: Pick<Vardiya, "startMinute" | "endMinute">) {
  return v.endMinute <= v.startMinute;
}

export function netDakika(v: Vardiya): number {
  return aralikDakika(v.startMinute, v.endMinute) - v.breakMinutes;
}

/** 510 → "8 sa 30 dk", 480 → "8 sa", 45 → "45 dk" */
export function sureYaz(dakika: number): string {
  const s = Math.floor(dakika / 60);
  const d = dakika % 60;
  if (s === 0) return `${d} dk`;
  return d === 0 ? `${s} sa` : `${s} sa ${d} dk`;
}

export function vardiyaDogrula(girdi: {
  baslangic: string;
  bitis: string;
  mola: string;
}): { hata: string } | { vardiya: Vardiya } {
  const startMinute = saatCoz(girdi.baslangic);
  const endMinute = saatCoz(girdi.bitis);
  if (startMinute === null) return { hata: "Başlangıç saatini gir." };
  if (endMinute === null) return { hata: "Bitiş saatini gir." };
  if (startMinute === endMinute) {
    return { hata: "Başlangıç ve bitiş saati aynı olamaz." };
  }

  const molaMetni = girdi.mola.trim() || "0";
  if (!/^\d+$/.test(molaMetni)) {
    return { hata: "Molayı dakika olarak, tam sayı gir." };
  }
  const breakMinutes = Number(molaMetni);
  if (breakMinutes > EN_UZUN_MOLA) {
    return { hata: `Mola en fazla ${EN_UZUN_MOLA} dakika olabilir.` };
  }
  if (breakMinutes >= aralikDakika(startMinute, endMinute)) {
    return { hata: "Mola, çalışma süresinden kısa olmalı." };
  }
  return { vardiya: { startMinute, endMinute, breakMinutes } };
}

/** Europe/Istanbul saatine göre bugünün tarihi: "2026-12-18" */
export function bugun(simdi: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(simdi);
}

function tarihNesnesi(tarih: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih)) return null;
  const d = new Date(`${tarih}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  // 2026-02-31 gibi taşan tarihleri reddet.
  return d.toISOString().slice(0, 10) === tarih ? d : null;
}

export function gunEkle(tarih: string, gun: number): string {
  const d = tarihNesnesi(tarih)!;
  d.setUTCDate(d.getUTCDate() + gun);
  return d.toISOString().slice(0, 10);
}

/** Tarih geçerli mi ve makul aralıkta mı (2000'den bugünden bir yıl sonrasına). */
export function tarihHatasi(tarih: string, bugunTarih: string): string | null {
  if (!tarihNesnesi(tarih)) return "Geçerli bir tarih gir.";
  if (tarih < "2000-01-01" || tarih > gunEkle(bugunTarih, 366)) {
    return "Bu tarih için kayıt girilemez.";
  }
  return null;
}

/** "2026-12-18" → "18 Aralık Cuma" */
export function tarihYaz(tarih: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    weekday: "long",
  }).format(tarihNesnesi(tarih)!);
}

/** "2026-12" → ilk ve son gün; geçersizse null. */
export function ayAraligi(ay: string): { ilk: string; son: string } | null {
  const ilk = `${ay}-01`;
  if (!/^\d{4}-\d{2}$/.test(ay) || !tarihNesnesi(ilk)) return null;
  return { ilk, son: gunEkle(ayKaydir(ay, 1) + "-01", -1) };
}

/** "2026-12", 1 → "2027-01" */
export function ayKaydir(ay: string, fark: number): string {
  const [yil, a] = ay.split("-").map(Number);
  const toplam = yil * 12 + (a - 1) + fark;
  return `${Math.floor(toplam / 12)}-${String((toplam % 12) + 1).padStart(2, "0")}`;
}

/** "2026-12" → "Aralık 2026" */
export function ayYaz(ay: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(tarihNesnesi(`${ay}-01`)!);
}

export function notTemizle(metin: string): string | null {
  const temiz = metin.trim().slice(0, NOT_EN_UZUN);
  return temiz === "" ? null : temiz;
}
