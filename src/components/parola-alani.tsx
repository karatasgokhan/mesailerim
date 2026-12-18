"use client";

import { useId, useState } from "react";

function GozIkonu({ acik }: { acik: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {!acik && <path d="M3 3l18 18" />}
    </svg>
  );
}

/** Göz düğmesiyle parolayı gösterip gizleyebilen parola alanı. */
export function ParolaAlani({
  etiket,
  ...props
}: { etiket: string } & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
>) {
  const [gorunur, setGorunur] = useState(false);
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-base font-medium">
        {etiket}
      </label>
      <div className="relative flex">
        <input
          id={id}
          required
          type={gorunur ? "text" : "password"}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="h-14 w-full rounded-xl border border-zinc-300 bg-white pr-14 pl-4 text-lg outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-100"
          {...props}
        />
        <button
          type="button"
          onClick={() => setGorunur((g) => !g)}
          aria-label={gorunur ? "Parolayı gizle" : "Parolayı göster"}
          aria-pressed={gorunur}
          className="absolute inset-y-0 right-0 flex w-14 items-center justify-center text-zinc-500 dark:text-zinc-400"
        >
          <GozIkonu acik={gorunur} />
        </button>
      </div>
    </div>
  );
}
