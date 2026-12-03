import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Jageer Real Estate customer or operations account.",
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
        Secure Portal Access
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#113222]">
        Sign In to Jageer Real Estate
      </h1>
      <p className="mt-2 mb-6 text-sm text-[#4D5C55]">
        View your saved listings, enquiries, and scheduled tours — or access agency operations if authorized.
      </p>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-white" />}>
        <AuthForm mode="login" />
      </Suspense>
    </div>
  );
}
