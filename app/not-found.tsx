import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
        404 · Page Not Found
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold text-[#113222] sm:text-5xl">
        This Listing or Page Could Not Be Located
      </h1>
      <p className="mt-4 text-sm text-[#4D5C55] sm:text-base">
        The address may have been archived, moved, or mistyped. Explore active residential, commercial, and plot listings instead.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/properties"
          className="rounded-full bg-[#113222] px-6 py-3 text-sm font-semibold text-[#F7F5EF]"
        >
          Browse Properties
        </Link>
        <Link
          href="/"
          className="rounded-full border border-[#113222]/20 bg-white px-6 py-3 text-sm font-semibold text-[#113222]"
        >
          Back Home
        </Link>
      </div>
    </div>
  );
}
