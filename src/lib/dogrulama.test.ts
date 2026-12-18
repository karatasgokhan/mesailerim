import { describe, expect, it } from "vitest";
import { kullaniciAdiHatasi, parolaHatasi } from "./dogrulama";

describe("kullaniciAdiHatasi", () => {
  it.each(["ali", "mehmet_usta", "vardiya.3", "A".repeat(30)])(
    "%s geçerli",
    (ad) => {
      expect(kullaniciAdiHatasi(ad)).toBeNull();
    },
  );

  it.each(["al", "a".repeat(31), "şükrü", "ali veli", "ali@usta", ""])(
    "%s geçersiz",
    (ad) => {
      expect(kullaniciAdiHatasi(ad)).not.toBeNull();
    },
  );
});

describe("parolaHatasi", () => {
  it("8 karakterlik, eşleşen parolayı kabul eder", () => {
    expect(parolaHatasi("12345678", "12345678")).toBeNull();
  });

  it("kısa parolayı reddeder", () => {
    expect(parolaHatasi("1234567", "1234567")).toMatch(/en az 8/);
  });

  it("çok uzun parolayı reddeder", () => {
    const p = "a".repeat(129);
    expect(parolaHatasi(p, p)).toMatch(/en fazla/);
  });

  it("eşleşmeyen tekrarı reddeder", () => {
    expect(parolaHatasi("12345678", "12345679")).toMatch(/aynı değil/);
  });
});
