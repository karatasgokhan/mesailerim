import { randomInt } from "node:crypto";

// Karıştırılabilecek karakterler (0/O, 1/I/L) yok.
const ALFABE = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const UZUNLUK = 12;

/** Örn. "K7QM-2XPA-9TRD". Kullanıcıya bir kez gösterilir, hash'i saklanır. */
export function kurtarmaKoduUret(): string {
  let kod = "";
  for (let i = 0; i < UZUNLUK; i++) kod += ALFABE[randomInt(ALFABE.length)];
  return kod.match(/.{4}/g)!.join("-");
}

/** Kullanıcının yazdığı kodu karşılaştırmaya hazırlar: boşluk/tire atılır, büyük harf. */
export function kurtarmaKoduNormallestir(girdi: string): string {
  return girdi.replace(/[\s-]/g, "").toUpperCase();
}
