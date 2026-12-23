import { describe, expect, it } from "vitest";
import {
  bugun,
  dakikadanSaat,
  donem,
  donemKaydir,
  donemYaz,
  saattenDakika,
  sureYaz,
  tarihHatasi,
  tarihYaz,
} from "./mesai";

describe("süre", () => {
  it("saati dakikaya çevirir", () => {
    expect(saattenDakika("8")).toBe(480);
    expect(saattenDakika("8,5")).toBe(510);
    expect(saattenDakika(" 7.25 ")).toBe(435);
    expect(saattenDakika("24")).toBe(1440);
  });
  it("geçersizleri reddeder", () => {
    for (const m of ["", "0", "-1", "24,5", "abc", "8:30", "1,2,3"]) {
      expect(saattenDakika(m)).toBeNull();
    }
  });
  it("her dakika düzenleme formunda kayıpsız gidip gelir", () => {
    for (let d = 1; d <= 1440; d++) {
      expect(saattenDakika(dakikadanSaat(d))).toBe(d);
    }
  });
  it("yazar", () => {
    expect(dakikadanSaat(510)).toBe("8,5");
    expect(sureYaz(510)).toBe("8 sa 30 dk");
    expect(sureYaz(480)).toBe("8 sa");
    expect(sureYaz(45)).toBe("45 dk");
    expect(sureYaz(0)).toBe("0 sa");
  });
});

describe("dönemler", () => {
  it("sınırlar", () => {
    expect(donem("gun", "2026-12-23")).toEqual({
      ilk: "2026-12-23",
      son: "2026-12-23",
    });
    // Pazar, pazartesi başlayan haftanın son günüdür.
    expect(donem("hafta", "2026-12-27")).toEqual({
      ilk: "2026-12-21",
      son: "2026-12-27",
    });
    expect(donem("hafta", "2027-01-01")).toEqual({
      ilk: "2026-12-28",
      son: "2027-01-03",
    });
    expect(donem("ay", "2026-02-10")).toEqual({
      ilk: "2026-02-01",
      son: "2026-02-28",
    });
    expect(donem("ay", "2026-12-31").son).toBe("2026-12-31");
  });
  it("kaydırma", () => {
    expect(donemKaydir("ay", "2026-12-31", 1)).toBe("2027-01-01");
    expect(donemKaydir("ay", "2026-03-31", -1)).toBe("2026-02-01");
    expect(donemKaydir("hafta", "2026-12-23", -1)).toBe("2026-12-16");
    expect(donemKaydir("gun", "2026-12-31", 1)).toBe("2027-01-01");
  });
  it("Türkçe yazar", () => {
    expect(donemYaz("gun", "2026-12-23")).toBe("23 Aralık Çarşamba");
    expect(donemYaz("ay", "2026-12-23")).toBe("Aralık 2026");
    expect(donemYaz("hafta", "2026-12-23")).toMatch(/^21\s?–\s?27 Aralık$/);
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
});
