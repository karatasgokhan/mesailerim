import { describe, expect, it } from "vitest";
import { kurtarmaKoduNormallestir, kurtarmaKoduUret } from "./kurtarma-kodu";

describe("kurtarmaKoduUret", () => {
  it("XXXX-XXXX-XXXX biçiminde, karıştırılabilir karakter içermeyen kod üretir", () => {
    for (let i = 0; i < 200; i++) {
      expect(kurtarmaKoduUret()).toMatch(
        /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/,
      );
    }
  });

  it("her seferinde farklı kod üretir", () => {
    const kodlar = new Set(Array.from({ length: 100 }, kurtarmaKoduUret));
    expect(kodlar.size).toBe(100);
  });
});

describe("kurtarmaKoduNormallestir", () => {
  it("tireleri, boşlukları atar ve büyük harfe çevirir", () => {
    expect(kurtarmaKoduNormallestir(" k7qm-2xpa 9trd ")).toBe("K7QM2XPA9TRD");
  });

  it("üretilen kodla kullanıcının tiresiz yazdığı aynı sonucu verir", () => {
    const kod = kurtarmaKoduUret();
    expect(
      kurtarmaKoduNormallestir(kod.replaceAll("-", "").toLowerCase()),
    ).toBe(kurtarmaKoduNormallestir(kod));
  });
});
