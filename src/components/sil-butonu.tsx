"use client";

import { useFormStatus } from "react-dom";

function Buton({ etiket }: { etiket: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="h-14 w-full rounded-xl border border-red-300 font-semibold text-red-700 disabled:opacity-60 dark:border-red-900 dark:text-red-400"
    >
      {pending ? "Siliniyor…" : etiket}
    </button>
  );
}

/** Onay isteyip silme işlemini çalıştıran form. */
export function SilButonu({
  id,
  silAction,
  etiket,
  soru,
}: {
  id: string;
  silAction: (form: FormData) => Promise<void>;
  etiket: string;
  soru: string;
}) {
  return (
    <form
      action={silAction}
      onSubmit={(e) => {
        if (!confirm(soru)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Buton etiket={etiket} />
    </form>
  );
}
