# mesailerim

Mavi yakalı çalışanların mesai saatlerini girip fazla mesailerini takip ettiği web uygulaması.

## Geliştirme

```bash
pnpm install
pnpm db:up                 # yerel PostgreSQL (Docker, 5435 portu)
cp .env.example .env.local # BETTER_AUTH_SECRET'ı doldur
pnpm dev
```

Uygulama http://localhost:3000 adresinde açılır. `RESEND_API_KEY` boşsa giriş bağlantısı e-posta yerine konsola yazılır.

## Veritabanı

Şema `src/db/schema.ts` dosyasında. Şemayı değiştirdikten sonra migration üret:

```bash
pnpm db:generate --name <aciklama>
```

Migration'lar `drizzle/` klasöründe tutulur ve sunucu her başladığında otomatik uygulanır (`src/instrumentation.ts`).

## Ortam değişkenleri (yayın)

| Değişken             | Açıklama                                                               |
| -------------------- | ---------------------------------------------------------------------- |
| `DATABASE_URL`       | Uygulamaya ait PostgreSQL veritabanı ve kullanıcısı                    |
| `BETTER_AUTH_SECRET` | Oturum imzalama anahtarı (en az 32 karakter)                           |
| `BETTER_AUTH_URL`    | `https://mesailerim.gokhankaratas.com`                                 |
| `RESEND_API_KEY`     | Giriş e-postaları için Resend anahtarı                                 |
| `EMAIL_FROM`         | Gönderen adresi, ör. `mesailerim <giris@mesailerim.gokhankaratas.com>` |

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
