// Mesai kayıtları için saf yardımcılar. Süreler dakika olarak tutulur.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function uuidMi(metin: string): boolean {
  return UUID.test(metin);
}

/** "8", "8,5" ya da "8.5" (saat) → dakika. 0-24 saat dışında ya da geçersizse null. */
export function saattenDakika(metin: string): number | null {
  const temiz = metin.trim().replace(",", ".");
  if (!/^\d{1,2}(\.\d{1,2})?$/.test(temiz)) return null;
  const dakika = Math.round(Number(temiz) * 60);
  return dakika > 0 && dakika <= 24 * 60 ? dakika : null;
}

/** 510 → "8,5" */
export function dakikadanSaat(dakika: number): string {
  return String(Number((dakika / 60).toFixed(2))).replace(".", ",");
}

/** 510 → "8 sa 30 dk", 480 → "8 sa", 45 → "45 dk", 0 → "0 sa" */
export function sureYaz(dakika: number): string {
  const s = Math.floor(dakika / 60);
  const d = dakika % 60;
  if (s === 0 && d > 0) return `${d} dk`;
  return d === 0 ? `${s} sa` : `${s} sa ${d} dk`;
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

export type Gorunum = "gun" | "hafta" | "ay";

export function gorunumCoz(deger: unknown): Gorunum {
  return deger === "gun" || deger === "hafta" ? deger : "ay";
}

function ayBasi(tarih: string, fark = 0): string {
  const d = tarihNesnesi(tarih)!;
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + fark);
  return d.toISOString().slice(0, 10);
}

/** Tarihin içinde bulunduğu günün, haftanın (pazartesi başlar) ya da ayın sınırları. */
export function donem(gorunum: Gorunum, tarih: string) {
  if (gorunum === "gun") return { ilk: tarih, son: tarih };
  if (gorunum === "hafta") {
    const gun = (tarihNesnesi(tarih)!.getUTCDay() + 6) % 7;
    const ilk = gunEkle(tarih, -gun);
    return { ilk, son: gunEkle(ilk, 6) };
  }
  return { ilk: ayBasi(tarih), son: gunEkle(ayBasi(tarih, 1), -1) };
}

/** Önceki (-1) ya da sonraki (1) dönemden bir tarih. */
export function donemKaydir(gorunum: Gorunum, tarih: string, yon: 1 | -1) {
  if (gorunum === "ay") return ayBasi(tarih, yon);
  return gunEkle(tarih, gorunum === "hafta" ? 7 * yon : yon);
}

/** "23 Aralık Çarşamba", "21–27 Aralık" ya da "Aralık 2026" */
export function donemYaz(gorunum: Gorunum, tarih: string): string {
  if (gorunum === "gun") return tarihYaz(tarih);
  const { ilk, son } = donem(gorunum, tarih);
  if (gorunum === "hafta") {
    return new Intl.DateTimeFormat("tr-TR", {
      timeZone: "UTC",
      day: "numeric",
      month: "long",
    }).formatRange(tarihNesnesi(ilk)!, tarihNesnesi(son)!);
  }
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(tarihNesnesi(ilk)!);
}
