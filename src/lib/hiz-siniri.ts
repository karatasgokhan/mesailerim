/**
 * Bellek içi, kayan pencereli hız sınırı. Uygulama tek container'da çalıştığı için yeterli.
 * Better Auth'un kendi sınırı yalnızca HTTP uçlarını kapsar; server action'lar bunu kullanır.
 */
export function hizSiniriOlustur(pencereMs: number, enFazla: number) {
  const kayitlar = new Map<string, number[]>();

  return function izinVer(anahtar: string, simdi = Date.now()): boolean {
    const gecerli = (kayitlar.get(anahtar) ?? []).filter(
      (t) => simdi - t < pencereMs,
    );
    if (gecerli.length >= enFazla) {
      kayitlar.set(anahtar, gecerli);
      return false;
    }
    gecerli.push(simdi);
    kayitlar.set(anahtar, gecerli);
    return true;
  };
}
