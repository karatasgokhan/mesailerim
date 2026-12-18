export const KULLANICI_ADI_MIN = 3;
export const KULLANICI_ADI_MAX = 30;
export const PAROLA_MIN = 8;
export const PAROLA_MAX = 128;

/** Hata mesajı döner; geçerliyse null. Kullanıcı adı küçük harfe çevrilerek saklanır. */
export function kullaniciAdiHatasi(ad: string): string | null {
  if (ad.length < KULLANICI_ADI_MIN || ad.length > KULLANICI_ADI_MAX) {
    return `Kullanıcı adı ${KULLANICI_ADI_MIN}-${KULLANICI_ADI_MAX} karakter olmalı.`;
  }
  if (!/^[a-zA-Z0-9_.]+$/.test(ad)) {
    return "Kullanıcı adında yalnızca İngilizce harf, rakam, nokta ve alt çizgi kullan (ş yerine s gibi).";
  }
  return null;
}

export function parolaHatasi(parola: string, tekrar: string): string | null {
  if (parola.length < PAROLA_MIN)
    return `Parola en az ${PAROLA_MIN} karakter olmalı.`;
  if (parola.length > PAROLA_MAX)
    return `Parola en fazla ${PAROLA_MAX} karakter olabilir.`;
  if (parola !== tekrar) return "Parolalar birbiriyle aynı değil.";
  return null;
}
