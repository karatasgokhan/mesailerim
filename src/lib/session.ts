import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Oturum yoksa giriş sayfasına gönderir; varsa kullanıcı kimliğini döner. */
export async function oturumluKullanici(): Promise<string> {
  const session = await getSession();
  if (!session) redirect("/giris");
  return session.user.id;
}
