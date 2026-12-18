import Link from "next/link";

export function Alan({
  etiket,
  ...props
}: { etiket: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-base font-medium">{etiket}</span>
      <input
        required
        className="h-14 rounded-xl border border-zinc-300 bg-white px-4 text-lg outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-100"
        {...props}
      />
    </label>
  );
}

export function AnaButon(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="h-14 rounded-xl bg-zinc-900 text-lg font-semibold text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
      {...props}
    />
  );
}

export function HataMesaji({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200"
    >
      {children}
    </p>
  );
}

export function MetinLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="py-2 font-medium underline underline-offset-4">
      {children}
    </Link>
  );
}

/** Bir alanı tek dokunuşla dolduran küçük yuvarlak düğme. */
export function Kisayol({
  secili,
  ...props
}: { secili?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={secili}
      className="h-10 rounded-full border border-zinc-300 px-4 text-sm font-medium aria-pressed:border-zinc-900 aria-pressed:bg-zinc-900 aria-pressed:text-white dark:border-zinc-700 dark:aria-pressed:border-zinc-100 dark:aria-pressed:bg-zinc-100 dark:aria-pressed:text-zinc-900"
      {...props}
    />
  );
}
