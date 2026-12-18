// Fazla mesai hesaplama motoru. Arayüzden bağımsız, saf fonksiyonlar.
//
// Kurallar:
// - Hafta pazartesi başlar.
// - Her çalışma dakikası takvim gününe göre sınıflanır: resmi tatil (yarım
//   günlerde 13:00'ten sonrası), hafta tatili günü ya da normal gün.
//   Resmi tatil, hafta tatilinin önüne geçer.
// - Mola, vardiyanın parçalarına süreleriyle orantılı dağıtılır.
// - Haftalık eşik (varsayılan 45 saat) yalnızca normal günlerdeki çalışmaya
//   uygulanır; eşiği aşan dakikalar, zaman sırasına göre fazla mesai sayılır.
//   Tatilde çalışma kendi çarpanıyla ayrıca ödendiği için eşiğe katılmaz.

import { GUN_DAKIKA, aralikDakika, gunEkle, type Vardiya } from "./mesai";
import { tatilBilgisi, YARIM_GUN_BASLANGICI } from "./tatiller";

export type Ayarlar = {
  haftalikEsikDakika: number;
  fazlaMesaiCarpani: number;
  haftaTatiliCarpani: number;
  resmiTatilCarpani: number;
  /** 0 = pazar … 6 = cumartesi */
  haftaTatiliGunu: number;
};

export const VARSAYILAN_AYARLAR: Ayarlar = {
  haftalikEsikDakika: 45 * 60,
  fazlaMesaiCarpani: 1.5,
  haftaTatiliCarpani: 1.5,
  resmiTatilCarpani: 2,
  haftaTatiliGunu: 0,
};

export type HesapKaydi = Vardiya & { workDate: string };

export type Dokum = {
  normal: number;
  fazlaMesai: number;
  haftaTatili: number;
  resmiTatil: number;
};

type Tur = "normal" | "haftaTatili" | "resmiTatil";

type Parca = {
  tarih: string;
  /** Sıralama için: kayıt tarihinden itibaren mutlak dakika. */
  sira: number;
  dakika: number;
  tur: Tur;
};

export function bosDokum(): Dokum {
  return { normal: 0, fazlaMesai: 0, haftaTatili: 0, resmiTatil: 0 };
}

export function toplamDakika(d: Dokum): number {
  return d.normal + d.fazlaMesai + d.haftaTatili + d.resmiTatil;
}

/** Ücret hesabında kullanılacak, çarpanlarla ağırlıklandırılmış dakika. */
export function ucreteEsasDakika(d: Dokum, a: Ayarlar): number {
  return (
    d.normal +
    d.fazlaMesai * a.fazlaMesaiCarpani +
    d.haftaTatili * a.haftaTatiliCarpani +
    d.resmiTatil * a.resmiTatilCarpani
  );
}

function haftaninGunu(tarih: string): number {
  return new Date(`${tarih}T00:00:00Z`).getUTCDay();
}

/** Tarihin içinde bulunduğu haftanın pazartesisi. */
export function haftaBasi(tarih: string): string {
  return gunEkle(tarih, -((haftaninGunu(tarih) + 6) % 7));
}

function gunTuru(tarih: string, dakika: number, a: Ayarlar): Tur {
  const tatil = tatilBilgisi(tarih);
  if (tatil && (!tatil.yarimGun || dakika >= YARIM_GUN_BASLANGICI)) {
    return "resmiTatil";
  }
  return haftaninGunu(tarih) === a.haftaTatiliGunu ? "haftaTatili" : "normal";
}

/** Kaydı gün ve yarım gün sınırlarından böler, molayı orantılı düşer. */
function parcala(k: HesapKaydi, a: Ayarlar): Parca[] {
  const sure = aralikDakika(k.startMinute, k.endMinute);
  const ham: Parca[] = [];
  let bas = k.startMinute;
  const son = k.startMinute + sure;
  while (bas < son) {
    const gun = Math.floor(bas / GUN_DAKIKA);
    const tarih = gunEkle(k.workDate, gun);
    const gunIci = bas - gun * GUN_DAKIKA;
    const sinirlar = [GUN_DAKIKA, son - gun * GUN_DAKIKA];
    if (gunIci < YARIM_GUN_BASLANGICI) sinirlar.push(YARIM_GUN_BASLANGICI);
    const bitis = Math.min(...sinirlar);
    ham.push({
      tarih,
      sira: bas,
      dakika: bitis - gunIci,
      tur: gunTuru(tarih, gunIci, a),
    });
    bas = gun * GUN_DAKIKA + bitis;
  }

  // Molayı en büyük kalan yöntemiyle tam dakikalara dağıt.
  const paylar = ham.map((p) => (k.breakMinutes * p.dakika) / sure);
  const tamlar = paylar.map(Math.floor);
  let artan = k.breakMinutes - tamlar.reduce((x, y) => x + y, 0);
  paylar
    .map((p, i) => [p - tamlar[i], i] as const)
    .sort((x, y) => y[0] - x[0])
    .forEach(([, i]) => {
      if (artan > 0) {
        tamlar[i]++;
        artan--;
      }
    });
  return ham.map((p, i) => ({ ...p, dakika: p.dakika - tamlar[i] }));
}

/**
 * Kayıtları gün gün döker. Haftalık eşiğin doğru hesaplanması için kayıtlar,
 * istenen günlerin haftalarının tamamını (ve bir önceki günü) kapsamalıdır.
 */
export function gunlukDokum(
  kayitlar: HesapKaydi[],
  a: Ayarlar = VARSAYILAN_AYARLAR,
): Map<string, Dokum> {
  const parcalar = kayitlar
    .flatMap((k) =>
      parcala(k, a).map((p) => ({
        ...p,
        sira: Date.parse(`${k.workDate}T00:00:00Z`) / 60000 + p.sira,
      })),
    )
    .sort((x, y) => x.sira - y.sira);

  const gunler = new Map<string, Dokum>();
  const haftaNormal = new Map<string, number>();

  for (const p of parcalar) {
    const d = gunler.get(p.tarih) ?? bosDokum();
    gunler.set(p.tarih, d);
    if (p.tur !== "normal") {
      d[p.tur] += p.dakika;
      continue;
    }
    const hafta = haftaBasi(p.tarih);
    const onceki = haftaNormal.get(hafta) ?? 0;
    const kalan = Math.max(0, a.haftalikEsikDakika - onceki);
    d.normal += Math.min(p.dakika, kalan);
    d.fazlaMesai += Math.max(0, p.dakika - kalan);
    haftaNormal.set(hafta, onceki + p.dakika);
  }
  return gunler;
}

/** [ilk, son] aralığındaki günlerin dökümlerini toplar. */
export function aralikToplami(
  gunler: Map<string, Dokum>,
  ilk: string,
  son: string,
): Dokum {
  const t = bosDokum();
  for (const [tarih, d] of gunler) {
    if (tarih < ilk || tarih > son) continue;
    t.normal += d.normal;
    t.fazlaMesai += d.fazlaMesai;
    t.haftaTatili += d.haftaTatili;
    t.resmiTatil += d.resmiTatil;
  }
  return t;
}
