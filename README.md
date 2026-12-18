# mesailerim

Mavi yakalı çalışanların mesai saatlerini girip fazla mesailerini takip ettiği web uygulaması.

## Geliştirme

```bash
pnpm install
pnpm dev
```

Uygulama http://localhost:3000 adresinde açılır.

## Kontroller

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Yayın

Coolify, depodaki `Dockerfile` ile imajı oluşturur. Container 3000 portunu dinler; sağlık kontrolü `/api/health`.

## Katkı

`main` dalına doğrudan push yapılmaz; her değişiklik bir PR ile gelir ve CI geçmeden birleştirilmez.

Gizli depoda GitHub dal koruması ücretsiz planda açık olmadığı için bu kural yerelde uygulanır: `pnpm install`, `.githooks/pre-push` hook'unu etkinleştirir ve bu hook `main`'e push'u reddeder.
