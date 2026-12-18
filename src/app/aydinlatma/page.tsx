import Link from "next/link";

export const metadata = { title: "Aydınlatma metni · mesailerim" };

// TASLAK: Yayından önce veri sorumlusu bilgileri ve sunucu konumu
// doldurulmalı, metin hukuki açıdan gözden geçirilmelidir.
const VERI_SORUMLUSU = "[Veri sorumlusunun adı soyadı]";
const ILETISIM = "[başvuru için iletişim adresi]";
const SUNUCU_KONUMU = "[sunucunun bulunduğu ülke]";
const GUNCELLEME = "18 Aralık 2026";

function Bolum({
  baslik,
  children,
}: {
  baslik: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">{baslik}</h2>
      {children}
    </section>
  );
}

export default function AydinlatmaSayfasi() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-8 leading-relaxed text-zinc-800 dark:text-zinc-200">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        Kişisel Verilerin Korunması Aydınlatma Metni
      </h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Son güncelleme: {GUNCELLEME}
      </p>
      <p>
        Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu&apos;nun (KVKK)
        10. maddesi uyarınca, mesailerim&apos;i kullanırken işlenen kişisel
        verilerin hakkında seni bilgilendirmek için hazırlanmıştır.
      </p>

      <Bolum baslik="1. Veri sorumlusu">
        <p>
          Veri sorumlusu {VERI_SORUMLUSU}&apos;dır. Başvuruların için:{" "}
          {ILETISIM}.
        </p>
      </Bolum>

      <Bolum baslik="2. İşlenen kişisel veriler">
        <p>Yalnızca hizmet için gereken en az veriyi işliyoruz:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Hesap bilgileri:</strong> seçtiğin kullanıcı adı. Parolan ve
            kurtarma kodun yalnızca geri çevrilemez şekilde (özet olarak)
            saklanır; kimse göremez.
          </li>
          <li>
            <strong>Mesai bilgileri:</strong> girdiğin tarih, başlangıç ve bitiş
            saatleri, mola süreleri, notlar ve vardiya şablonları.
          </li>
          <li>
            <strong>Ayarlar:</strong> haftalık çalışma süresi, çarpanlar, hafta
            tatili günü ve girersen saat ücretin.
          </li>
          <li>
            <strong>Oturum bilgisi:</strong> giriş yaptığını hatırlamak için
            tarayıcına bir oturum çerezi yerleştirilir. Tema tercihin
            (açık/koyu) yalnızca kendi cihazında saklanır, bize gönderilmez.
          </li>
        </ul>
        <p>
          Ad soyad, e-posta, telefon, T.C. kimlik numarası, işveren bilgisi ya
          da konum istemiyoruz. IP adresin ve tarayıcı bilgin oturum
          kayıtlarında saklanmaz; aşırı deneme saldırılarını önlemek için
          yalnızca kısa süreli olarak sunucu belleğinde tutulur. Notlar alanına
          sağlık bilgisi gibi özel nitelikli veri yazmamanı rica ederiz.
        </p>
      </Bolum>

      <Bolum baslik="3. İşleme amaçları ve hukuki sebepler">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Hesabını oluşturmak, mesai kayıtlarını saklamak ve fazla mesai
            hesabını yapmak: hizmet sözleşmesinin kurulması ve ifası (KVKK m.
            5/2-c).
          </li>
          <li>
            Hesabını ve hizmeti kötüye kullanıma karşı korumak: meşru
            menfaatimiz (KVKK m. 5/2-f).
          </li>
        </ul>
        <p>
          Verilerin reklam, profilleme ya da pazarlama için kullanılmaz; analiz
          ve izleme araçları kullanılmaz.
        </p>
      </Bolum>

      <Bolum baslik="4. Toplama yöntemi">
        <p>Veriler, siteye girdiğin bilgilerden elektronik ortamda toplanır.</p>
      </Bolum>

      <Bolum baslik="5. Aktarım">
        <p>
          Verilerin satılmaz ve üçüncü kişilerle paylaşılmaz. Hizmet, Hetzner
          Online GmbH&apos;nin {SUNUCU_KONUMU} bulunan sunucularında
          barındırılır; site trafiği Cloudflare, Inc. ağı üzerinden iletilir. Bu
          altyapı hizmetleri nedeniyle verilerin yurt dışında işlenebilir (KVKK
          m. 9). Yasal bir yükümlülük olduğunda yetkili kamu kurumlarına
          aktarılabilir.
        </p>
      </Bolum>

      <Bolum baslik="6. Saklama süresi">
        <p>
          Verilerin, hesabını silene kadar saklanır. Ayarlar sayfasındaki
          &quot;Hesabımı ve tüm verilerimi sil&quot; seçeneğiyle hesabını ve
          bütün kayıtlarını istediğin an kalıcı olarak silebilirsin.
        </p>
      </Bolum>

      <Bolum baslik="7. Hakların">
        <p>KVKK&apos;nın 11. maddesi uyarınca;</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>kişisel verilerinin işlenip işlenmediğini öğrenme,</li>
          <li>işlenmişse buna ilişkin bilgi talep etme,</li>
          <li>
            işlenme amacını ve amacına uygun kullanılıp kullanılmadığını
            öğrenme,
          </li>
          <li>aktarıldığı üçüncü kişileri bilme,</li>
          <li>eksik ya da yanlış işlenmişse düzeltilmesini isteme,</li>
          <li>silinmesini ya da yok edilmesini isteme,</li>
          <li>
            düzeltme ve silme işlemlerinin aktarıldığı üçüncü kişilere
            bildirilmesini isteme,
          </li>
          <li>
            otomatik sistemlerle analiz edilmesi sonucu aleyhine bir sonuç
            çıkmasına itiraz etme,
          </li>
          <li>
            kanuna aykırı işleme nedeniyle zarara uğrarsan zararın giderilmesini
            talep etme
          </li>
        </ul>
        <p>
          haklarına sahipsin. Başvurularını {ILETISIM} üzerinden iletebilirsin;
          en geç 30 gün içinde yanıtlanır.
        </p>
      </Bolum>

      <Link
        href="/"
        className="mt-2 flex h-14 items-center justify-center rounded-xl border border-zinc-300 text-lg font-semibold dark:border-zinc-700"
      >
        Ana sayfa
      </Link>
    </main>
  );
}
