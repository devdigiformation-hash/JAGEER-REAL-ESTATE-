"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
        Unexpected Interruption
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold text-[#113222]">
        Something Went Wrong Loading This View
      </h1>
      <p className="mt-3 text-sm text-[#4D5C55]">
        Please retry below or return to our property catalog.
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-[#113222] px-5 py-2.5 text-sm font-semibold text-[#F7F5EF]"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-full border border-[#113222]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#113222]"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
