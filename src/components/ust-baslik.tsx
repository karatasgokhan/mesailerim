import Link from "next/link";

/** Alt sayfalar için geri bağlantılı başlık. */
export function UstBaslik({ baslik, geri }: { baslik: string; geri: string }) {
  return (
    <div className="flex items-center gap-2">
      <Link
        href={geri}
        aria-label="Geri"
        className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-2xl"
      >
        ‹
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">{baslik}</h1>
    </div>
  );
}
