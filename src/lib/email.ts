import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM;
const resend = apiKey ? new Resend(apiKey) : null;

export async function sendMagicLinkEmail(to: string, url: string) {
  if (!resend || !from) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY veya EMAIL_FROM tanımlı değil.");
    }
    console.log(`[geliştirme] ${to} için giriş bağlantısı: ${url}`);
    return;
  }

  const { error } = await resend.emails.send({
    from,
    to,
    subject: "mesailerim giriş bağlantın",
    text: [
      "mesailerim'e giriş yapmak için aşağıdaki bağlantıyı aç:",
      "",
      url,
      "",
      "Bağlantı 15 dakika geçerlidir ve yalnızca bir kez kullanılabilir.",
      "Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.",
    ].join("\n"),
  });

  if (error) {
    throw new Error(`Giriş e-postası gönderilemedi: ${error.message}`);
  }
}
