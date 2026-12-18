import { describe, expect, it } from "vitest";
import { ayarlarDogrula, sayiCoz, tlYaz } from "./ayarlar";

const gecerli = {
  esik: "45",
  fazlaMesai: "1,5",
  haftaTatili: "1.5",
  resmiTatil: "2",
  tatilGunu: "0",
  ucret: "",
};

describe("sayiCoz", () => {
  it("virgül ve noktayı kabul eder", () => {
    expect(sayiCoz("1,5")).toBe(1.5);
    expect(sayiCoz("1.25")).toBe(1.25);
    expect(sayiCoz(" 45 ")).toBe(45);
  });
  it("geçersizleri reddeder", () => {
    expect(sayiCoz("")).toBeNull();
    expect(sayiCoz("-1")).toBeNull();
    expect(sayiCoz("1,2,3")).toBeNull();
    expect(sayiCoz("abc")).toBeNull();
  });
});

describe("ayarlarDogrula", () => {
  it("varsayılan değerleri çözer", () => {
    expect(ayarlarDogrula(gecerli)).toEqual({
      ayarlar: {
        haftalikEsikDakika: 2700,
        fazlaMesaiCarpani: 1.5,
        haftaTatiliCarpani: 1.5,
        resmiTatilCarpani: 2,
        haftaTatiliGunu: 0,
      },
      saatUcreti: null,
    });
  });

  it("yarım saatlik eşik ve ücret", () => {
    const s = ayarlarDogrula({ ...gecerli, esik: "37,5", ucret: "152,75" });
    expect(s).toMatchObject({
      ayarlar: { haftalikEsikDakika: 2250 },
      saatUcreti: 152.75,
    });
  });

  it("hataları yakalar", () => {
    expect(ayarlarDogrula({ ...gecerli, esik: "0" })).toHaveProperty("hata");
    expect(ayarlarDogrula({ ...gecerli, esik: "45,25" })).toHaveProperty(
      "hata",
    );
    expect(ayarlarDogrula({ ...gecerli, fazlaMesai: "0,5" })).toHaveProperty(
      "hata",
    );
    expect(ayarlarDogrula({ ...gecerli, resmiTatil: "6" })).toHaveProperty(
      "hata",
    );
    expect(ayarlarDogrula({ ...gecerli, tatilGunu: "7" })).toHaveProperty(
      "hata",
    );
    expect(ayarlarDogrula({ ...gecerli, ucret: "0" })).toHaveProperty("hata");
    expect(ayarlarDogrula({ ...gecerli, ucret: "1,234" })).toHaveProperty(
      "hata",
    );
  });
});

describe("tlYaz", () => {
  it("Türk lirası biçimi", () => {
    expect(tlYaz(1234.5).replace(/\s/g, " ")).toBe("₺1.234,50");
  });
});
