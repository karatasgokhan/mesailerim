// Türkiye resmi tatilleri (2429 sayılı Kanun).
// Sabit tarihli tatiller her yıl için üretilir. Dini bayramlar ay takvimine
// bağlı olduğundan aşağıdaki tabloda tutulur; yeni yıllar elle eklenmelidir.

export type Tatil = {
  ad: string;
  /** Arife ve 28 Ekim: tatil 13:00'te başlar. */
  yarimGun?: true;
};

/** Yarım gün tatillerin başladığı saat (dakika). */
export const YARIM_GUN_BASLANGICI = 13 * 60;

const SABIT: Record<string, Tatil> = {
  "01-01": { ad: "Yılbaşı" },
  "04-23": { ad: "Ulusal Egemenlik ve Çocuk Bayramı" },
  "05-01": { ad: "Emek ve Dayanışma Günü" },
  "05-19": { ad: "Atatürk'ü Anma, Gençlik ve Spor Bayramı" },
  "07-15": { ad: "Demokrasi ve Milli Birlik Günü" },
  "08-30": { ad: "Zafer Bayramı" },
  "10-28": { ad: "Cumhuriyet Bayramı arifesi", yarimGun: true },
  "10-29": { ad: "Cumhuriyet Bayramı" },
};

// Diyanet İşleri Başkanlığı takvimi.
const DINI: Record<string, Tatil> = {
  "2026-03-19": { ad: "Ramazan Bayramı arifesi", yarimGun: true },
  "2026-03-20": { ad: "Ramazan Bayramı 1. gün" },
  "2026-03-21": { ad: "Ramazan Bayramı 2. gün" },
  "2026-03-22": { ad: "Ramazan Bayramı 3. gün" },
  "2026-05-26": { ad: "Kurban Bayramı arifesi", yarimGun: true },
  "2026-05-27": { ad: "Kurban Bayramı 1. gün" },
  "2026-05-28": { ad: "Kurban Bayramı 2. gün" },
  "2026-05-29": { ad: "Kurban Bayramı 3. gün" },
  "2026-05-30": { ad: "Kurban Bayramı 4. gün" },
  "2027-03-08": { ad: "Ramazan Bayramı arifesi", yarimGun: true },
  "2027-03-09": { ad: "Ramazan Bayramı 1. gün" },
  "2027-03-10": { ad: "Ramazan Bayramı 2. gün" },
  "2027-03-11": { ad: "Ramazan Bayramı 3. gün" },
  "2027-05-15": { ad: "Kurban Bayramı arifesi", yarimGun: true },
  "2027-05-16": { ad: "Kurban Bayramı 1. gün" },
  "2027-05-17": { ad: "Kurban Bayramı 2. gün" },
  "2027-05-18": { ad: "Kurban Bayramı 3. gün" },
  "2027-05-19": { ad: "Kurban Bayramı 4. gün" },
};

/** Dini bayram tablosunun kapsadığı yıllar. */
export const DINI_BAYRAM_YILLARI = [2026, 2027];

/**
 * Tarihin resmi tatil bilgisi; tatil değilse null. Aynı güne iki tatil
 * denk gelirse (ör. 19 Mayıs 2027) tam gün olan öne alınır.
 */
export function tatilBilgisi(tarih: string): Tatil | null {
  const dini = DINI[tarih];
  const sabit = SABIT[tarih.slice(5)];
  if (dini && sabit) {
    return dini.yarimGun ? sabit : dini;
  }
  return dini ?? sabit ?? null;
}
