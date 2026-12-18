import { describe, expect, it } from "vitest";
import { hizSiniriOlustur } from "./hiz-siniri";

describe("hizSiniriOlustur", () => {
  it("pencere içinde sınırı aşan isteği reddeder", () => {
    const izinVer = hizSiniriOlustur(60_000, 3);
    expect([1, 2, 3, 4].map((i) => izinVer("ip", 1000 + i))).toEqual([
      true,
      true,
      true,
      false,
    ]);
  });

  it("pencere geçince yeniden izin verir", () => {
    const izinVer = hizSiniriOlustur(60_000, 1);
    expect(izinVer("ip", 0)).toBe(true);
    expect(izinVer("ip", 59_999)).toBe(false);
    expect(izinVer("ip", 60_000)).toBe(true);
  });

  it("farklı anahtarları ayrı sayar", () => {
    const izinVer = hizSiniriOlustur(60_000, 1);
    expect(izinVer("a", 0)).toBe(true);
    expect(izinVer("b", 0)).toBe(true);
  });
});
