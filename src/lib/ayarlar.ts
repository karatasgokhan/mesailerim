import { VARSAYILAN_AYARLAR, type Ayarlar } from "./hesap";

export type KullaniciAyarlari = { ayarlar: Ayarlar; saatUcreti: number | null };

export const VARSAYILAN_KULLANICI_AYARLARI: KullaniciAyarlari = {
  ayarlar: VARSAYILAN_AYARLAR,
  saatUcreti: null,
};

export const GUNLER = [
  "Pazar",
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
];

/** "1,5" ya da "1.5" → 1.5; geçersizse null. */
export function sayiCoz(metin: string): number | null {
  const temiz = metin.trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(temiz)) return null;
  return Number(temiz);
}

/** 1.5 → "1,5" */
export function sayiYaz(sayi: number): string {
  return String(sayi).replace(".", ",");
}

function ondalikHaneliMi(sayi: number, hane: number) {
  return Math.abs(sayi * 10 ** hane - Math.round(sayi * 10 ** hane)) < 1e-9;
}

function carpanHatasi(etiket: string, deger: number | null): string | null {
  if (deger === null || deger < 1 || deger > 5 || !ondalikHaneliMi(deger, 2)) {
    return `${etiket} 1 ile 5 arasında olmalı (ör. 1,5).`;
  }
  return null;
}

export function ayarlarDogrula(girdi: {
  esik: string;
  fazlaMesai: string;
  haftaTatili: string;
  resmiTatil: string;
  tatilGunu: string;
  ucret: string;
}): { hata: string } | KullaniciAyarlari {
  const esik = sayiCoz(girdi.esik);
  if (esik === null || esik < 1 || esik > 80 || !ondalikHaneliMi(esik, 1)) {
    return { hata: "Haftalık çalışma süresi 1 ile 80 saat arasında olmalı." };
  }
  const fazlaMesai = sayiCoz(girdi.fazlaMesai);
  const haftaTatili = sayiCoz(girdi.haftaTatili);
  const resmiTatil = sayiCoz(girdi.resmiTatil);
  const hata =
    carpanHatasi("Fazla mesai çarpanı", fazlaMesai) ??
    carpanHatasi("Hafta tatili çarpanı", haftaTatili) ??
    carpanHatasi("Resmi tatil çarpanı", resmiTatil);
  if (hata) return { hata };

  if (!/^[0-6]$/.test(girdi.tatilGunu)) {
    return { hata: "Hafta tatili gününü seç." };
  }

  let saatUcreti: number | null = null;
  if (girdi.ucret.trim() !== "") {
    saatUcreti = sayiCoz(girdi.ucret);
    if (
      saatUcreti === null ||
      saatUcreti <= 0 ||
      saatUcreti > 100000 ||
      !ondalikHaneliMi(saatUcreti, 2)
    ) {
      return { hata: "Saat ücretini TL olarak gir (ör. 150 ya da 152,75)." };
    }
  }

  return {
    ayarlar: {
      haftalikEsikDakika: Math.round(esik * 60),
      fazlaMesaiCarpani: fazlaMesai!,
      haftaTatiliCarpani: haftaTatili!,
      resmiTatilCarpani: resmiTatil!,
      haftaTatiliGunu: Number(girdi.tatilGunu),
    },
    saatUcreti,
  };
}

export function tlYaz(tutar: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(tutar);
}
