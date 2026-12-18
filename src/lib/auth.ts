import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";
import {
  KULLANICI_ADI_MAX,
  KULLANICI_ADI_MIN,
  PAROLA_MAX,
  PAROLA_MIN,
} from "./dogrulama";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  // Better Auth e-posta alanını zorunlu tutar. Kullanıcıdan e-posta istemiyoruz;
  // kayıtta her hesaba dışarıya kapalı bir iç adres verilir (bkz. kayit-ol).
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PAROLA_MIN,
    maxPasswordLength: PAROLA_MAX,
  },
  user: {
    additionalFields: {
      recoveryCodeHash: {
        type: "string",
        required: false,
        input: false,
        returned: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 90, // 90 gün
    updateAge: 60 * 60 * 24, // günde bir uzatılır
  },
  // E-posta tabanlı uçlar kapalı. Kayıt yalnızca sunucudaki kayıt işlemiyle yapılır.
  disabledPaths: [
    "/sign-up/email",
    "/sign-in/email",
    "/change-email",
    "/request-password-reset",
    "/reset-password",
    "/send-verification-email",
    "/verify-email",
  ],
  advanced: {
    // Cloudflare arkasında gerçek istemci IP'si; yalnızca hız sınırı için kullanılır.
    ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] },
  },
  rateLimit: {
    customRules: {
      "/sign-in/username": { window: 60, max: 5 },
    },
  },
  databaseHooks: {
    session: {
      create: {
        // KVKK: oturum kaydında IP adresi ve tarayıcı bilgisi tutulmaz.
        before: async (session) => ({
          data: { ...session, ipAddress: null, userAgent: null },
        }),
      },
    },
  },
  plugins: [
    username({
      minUsernameLength: KULLANICI_ADI_MIN,
      maxUsernameLength: KULLANICI_ADI_MAX,
    }),
    nextCookies(),
  ],
});
