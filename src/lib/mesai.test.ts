import { describe, expect, it } from "vitest";
import {
  ayAraligi,
  ayKaydir,
  bugun,
  geceyeTasar,
  netDakika,
  saatCoz,
  saatYaz,
  sureYaz,
  tarihHatasi,
  tarihYaz,
  vardiyaDogrula,
} from "./mesai";

describe("saatCoz / saatYaz", () => {
  it("geçerli saatleri çözer", () => {
    expect(saatCoz("08:30")).toBe(510);
    expect(saatCoz("0:05")).toBe(5);
    expect(saatCoz("23:59")).toBe(1439);
  });
  it("geçersizleri reddeder", () => {
    expect(saatCoz("24:00")).toBeNull();
    expect(saatCoz("12:60")).toBeNull();
    expect(saatCoz("")).toBeNull();
    expect(saatCoz("8.30")).toBeNull();
  });
  it("yazar", () => {
    expect(saatYaz(510)).toBe("08:30");
    expect(saatYaz(0)).toBe("00:00");
  });
});

describe("vardiyaDogrula", () => {
  const dogrula = (baslangic: string, bitis: string, mola = "0") =>
    vardiyaDogrula({ baslangic, bitis, mola });

  it("gündüz vardiyası", () => {
    const s = dogrula("08:00", "17:00", "60");
    expect(s).toEqual({
      vardiya: { startMinute: 480, endMinute: 1020, breakMinutes: 60 },
    });
    if ("vardiya" in s) {
      expect(netDakika(s.vardiya)).toBe(480);
      expect(geceyeTasar(s.vardiya)).toBe(false);
    }
  });

  it("gece vardiyası ertesi güne taşar", () => {
    const s = dogrula("22:00", "06:00", "30");
    expect("vardiya" in s && netDakika(s.vardiya)).toBe(450);
    expect("vardiya" in s && geceyeTasar(s.vardiya)).toBe(true);
  });

  it("boş mola sıfır sayılır", () => {
    const s = dogrula("09:00", "10:00", " ");
    expect("vardiya" in s && s.vardiya.breakMinutes).toBe(0);
  });

  it("hataları yakalar", () => {
    expect(dogrula("", "17:00")).toHaveProperty("hata");
    expect(dogrula("08:00", "")).toHaveProperty("hata");
    expect(dogrula("08:00", "08:00")).toHaveProperty("hata");
    expect(dogrula("08:00", "09:00", "60")).toHaveProperty("hata");
    expect(dogrula("08:00", "17:00", "-5")).toHaveProperty("hata");
    expect(dogrula("08:00", "17:00", "1.5")).toHaveProperty("hata");
    expect(dogrula("00:00", "23:59", "601")).toHaveProperty("hata");
  });
});

describe("sureYaz", () => {
  it("biçimler", () => {
    expect(sureYaz(510)).toBe("8 sa 30 dk");
    expect(sureYaz(480)).toBe("8 sa");
    expect(sureYaz(45)).toBe("45 dk");
  });
});

describe("tarihler", () => {
  it("İstanbul saatine göre bugün", () => {
    // UTC 21:30 → İstanbul'da ertesi gün 00:30
    expect(bugun(new Date("2026-12-18T21:30:00Z"))).toBe("2026-12-19");
    expect(bugun(new Date("2026-12-18T20:30:00Z"))).toBe("2026-12-18");
  });

  it("tarih doğrular", () => {
    expect(tarihHatasi("2026-12-18", "2026-12-18")).toBeNull();
    expect(tarihHatasi("2026-02-31", "2026-12-18")).not.toBeNull();
    expect(tarihHatasi("abc", "2026-12-18")).not.toBeNull();
    expect(tarihHatasi("1999-12-31", "2026-12-18")).not.toBeNull();
    expect(tarihHatasi("2028-01-01", "2026-12-18")).not.toBeNull();
  });

  it("Türkçe yazar", () => {
    expect(tarihYaz("2026-12-18")).toBe("18 Aralık Cuma");
  });

  it("ay aralığı ve kaydırma", () => {
    expect(ayAraligi("2026-02")).toEqual({
      ilk: "2026-02-01",
      son: "2026-02-28",
    });
    expect(ayAraligi("2026-12")).toEqual({
      ilk: "2026-12-01",
      son: "2026-12-31",
    });
    expect(ayAraligi("2026-13")).toBeNull();
    expect(ayKaydir("2026-12", 1)).toBe("2027-01");
    expect(ayKaydir("2026-01", -1)).toBe("2025-12");
  });
});
