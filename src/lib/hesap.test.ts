import { describe, expect, it } from "vitest";
import {
  aralikToplami,
  gunlukDokum,
  haftaBasi,
  toplamDakika,
  ucreteEsasDakika,
  VARSAYILAN_AYARLAR,
  type HesapKaydi,
} from "./hesap";
import { tatilBilgisi } from "./tatiller";

const sa = (s: number) => s * 60;

function kayit(
  workDate: string,
  bas: string,
  bit: string,
  mola = 0,
): HesapKaydi {
  const dk = (m: string) => {
    const [s, d] = m.split(":").map(Number);
    return s * 60 + d;
  };
  return {
    workDate,
    startMinute: dk(bas),
    endMinute: dk(bit),
    breakMinutes: mola,
  };
}

// 2026-12-14 pazartesi … 2026-12-20 pazar (tatil yok)
const PZT = "2026-12-14";

describe("haftaBasi", () => {
  it("pazartesiyi bulur", () => {
    expect(haftaBasi("2026-12-14")).toBe("2026-12-14");
    expect(haftaBasi("2026-12-18")).toBe("2026-12-14");
    expect(haftaBasi("2026-12-20")).toBe("2026-12-14");
    expect(haftaBasi("2026-12-21")).toBe("2026-12-21");
  });
});

describe("tatilBilgisi", () => {
  it("sabit, dini ve yarım gün tatiller", () => {
    expect(tatilBilgisi("2027-10-29")?.ad).toBe("Cumhuriyet Bayramı");
    expect(tatilBilgisi("2026-10-28")?.yarimGun).toBe(true);
    expect(tatilBilgisi("2026-05-27")?.ad).toBe("Kurban Bayramı 1. gün");
    expect(tatilBilgisi("2026-03-19")?.yarimGun).toBe(true);
    expect(tatilBilgisi("2026-12-18")).toBeNull();
  });
  it("çakışan günlerde ikisi de tam gün", () => {
    // 19 Mayıs 2027 hem Gençlik Bayramı hem Kurban Bayramı 4. gün
    expect(tatilBilgisi("2027-05-19")?.yarimGun).toBeUndefined();
  });
});

describe("gunlukDokum", () => {
  it("45 saate kadar normal, sonrası fazla mesai", () => {
    // Pzt-Cuma 08:00-18:00, 60 dk mola → günde 9 sa, toplam 45 sa
    const hafta = [0, 1, 2, 3, 4].map((g) =>
      kayit(`2026-12-${14 + g}`, "08:00", "18:00", 60),
    );
    let t = aralikToplami(gunlukDokum(hafta), PZT, "2026-12-20");
    expect(t).toEqual({
      normal: sa(45),
      fazlaMesai: 0,
      haftaTatili: 0,
      resmiTatil: 0,
    });

    // Cumartesi 4 saat daha → hepsi fazla mesai
    hafta.push(kayit("2026-12-19", "09:00", "13:00"));
    const gunler = gunlukDokum(hafta);
    t = aralikToplami(gunler, PZT, "2026-12-20");
    expect(t.normal).toBe(sa(45));
    expect(t.fazlaMesai).toBe(sa(4));
    expect(gunler.get("2026-12-19")?.fazlaMesai).toBe(sa(4));
    expect(gunler.get("2026-12-18")?.fazlaMesai).toBe(0);
  });

  it("eşik gün ortasında aşılırsa günü böler", () => {
    const hafta = [0, 1, 2, 3, 4].map((g) =>
      kayit(`2026-12-${14 + g}`, "08:00", "18:00"),
    ); // günde 10 sa
    const cuma = gunlukDokum(hafta).get("2026-12-18")!;
    expect(cuma.normal).toBe(sa(5));
    expect(cuma.fazlaMesai).toBe(sa(5));
  });

  it("hafta tatili (pazar) eşiğe katılmaz", () => {
    const gunler = gunlukDokum([kayit("2026-12-20", "08:00", "16:00")]);
    expect(gunler.get("2026-12-20")).toEqual({
      normal: 0,
      fazlaMesai: 0,
      haftaTatili: sa(8),
      resmiTatil: 0,
    });
  });

  it("haftalar ayrı hesaplanır", () => {
    const kayitlar = [
      kayit("2026-12-18", "00:00", "23:00"), // cuma 23 sa
      kayit("2026-12-19", "00:00", "23:00"), // cumartesi 23 sa → 1 sa fazla
      kayit("2026-12-21", "08:00", "18:00"), // sonraki pazartesi
    ];
    const gunler = gunlukDokum(kayitlar);
    expect(aralikToplami(gunler, PZT, "2026-12-20").fazlaMesai).toBe(sa(1));
    expect(gunler.get("2026-12-21")).toMatchObject({
      normal: sa(10),
      fazlaMesai: 0,
    });
  });

  it("gece vardiyası iki güne bölünür, mola orantılı düşer", () => {
    // Cumartesi 22:00 → pazar 06:00, 80 dk mola
    const gunler = gunlukDokum([kayit("2026-12-19", "22:00", "06:00", 80)]);
    // Cumartesi 2 sa (mola payı 20 dk), pazar 6 sa (mola payı 60 dk)
    expect(gunler.get("2026-12-19")?.normal).toBe(100);
    expect(gunler.get("2026-12-20")?.haftaTatili).toBe(300);
    expect(toplamDakika(aralikToplami(gunler, PZT, "2026-12-20"))).toBe(400);
  });

  it("pazar gecesi başlayan vardiyanın pazartesi kısmı yeni haftaya yazılır", () => {
    const gunler = gunlukDokum([kayit("2026-12-20", "22:00", "06:00")]);
    expect(gunler.get("2026-12-20")?.haftaTatili).toBe(sa(2));
    expect(gunler.get("2026-12-21")?.normal).toBe(sa(6));
  });

  it("resmi tatil", () => {
    // 29 Ekim 2026 perşembe
    const gunler = gunlukDokum([kayit("2026-10-29", "08:00", "17:00", 60)]);
    expect(gunler.get("2026-10-29")?.resmiTatil).toBe(sa(8));
  });

  it("resmi tatil pazara denk gelirse resmi tatil sayılır", () => {
    // 22 Mart 2026 pazar, Ramazan Bayramı 3. gün
    const gunler = gunlukDokum([kayit("2026-03-22", "08:00", "12:00")]);
    expect(gunler.get("2026-03-22")).toMatchObject({
      resmiTatil: sa(4),
      haftaTatili: 0,
    });
  });

  it("arife günü 13:00'ten sonrası resmi tatil", () => {
    // 28 Ekim 2026 çarşamba
    const gunler = gunlukDokum([kayit("2026-10-28", "08:00", "17:00")]);
    expect(gunler.get("2026-10-28")).toMatchObject({
      normal: sa(5),
      resmiTatil: sa(4),
    });
  });

  it("ayarlar: eşik ve hafta tatili günü değişebilir", () => {
    const ayarlar = {
      ...VARSAYILAN_AYARLAR,
      haftalikEsikDakika: sa(40),
      haftaTatiliGunu: 6,
    };
    const kayitlar = [0, 1, 2, 3, 4].map((g) =>
      kayit(`2026-12-${14 + g}`, "08:00", "17:00"),
    ); // 45 sa
    kayitlar.push(kayit("2026-12-19", "08:00", "12:00")); // cumartesi
    const t = aralikToplami(gunlukDokum(kayitlar, ayarlar), PZT, "2026-12-20");
    expect(t).toEqual({
      normal: sa(40),
      fazlaMesai: sa(5),
      haftaTatili: sa(4),
      resmiTatil: 0,
    });
  });

  it("aralık toplamı ayın dışındaki günleri saymaz", () => {
    const gunler = gunlukDokum([
      kayit("2026-11-30", "08:00", "12:00"),
      kayit("2026-12-01", "08:00", "12:00"),
    ]);
    expect(
      toplamDakika(aralikToplami(gunler, "2026-12-01", "2026-12-31")),
    ).toBe(sa(4));
  });
});

describe("ucreteEsasDakika", () => {
  it("çarpanları uygular", () => {
    expect(
      ucreteEsasDakika(
        { normal: 60, fazlaMesai: 60, haftaTatili: 60, resmiTatil: 60 },
        VARSAYILAN_AYARLAR,
      ),
    ).toBe(60 + 90 + 90 + 120);
  });
});
