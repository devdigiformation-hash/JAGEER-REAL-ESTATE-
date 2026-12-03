import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register a customer account to save properties, track enquiries, and manage viewing requests.",
};

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#85652D]">
        Customer Registration
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#113222]">
        Create Your Client Account
      </h1>
      <p className="mt-2 mb-6 text-sm text-[#4D5C55]">
        Save shortlisted homes and plots, submit enquiries, and follow scheduled appointments cleanly.
      </p>
      <Suspense fallback={<div className="h-72 animate-pulse rounded-3xl bg-white" />}>
        <AuthForm mode="register" />
      </Suspense>
    </div>
  );
}
