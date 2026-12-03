"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, UserPlus, AlertCircle } from "lucide-react";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, phone, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as {
        error?: string;
        user?: { role: string };
      };

      if (!res.ok) {
        setError(json.error || "Authentication failed");
        setSubmitting(false);
        return;
      }

      if (nextPath && nextPath.startsWith("/")) {
        router.push(nextPath);
      } else if (
        json.user?.role === "super_admin" ||
        json.user?.role === "agency_admin" ||
        json.user?.role === "agent"
      ) {
        router.push("/admin");
      } else {
        router.push("/account");
      }
      router.refresh();
    } catch {
      setError("Network error during authentication.");
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-[#113222]/15 bg-white p-6 shadow-sm sm:p-8"
      data-testid={mode === "login" ? "login-form" : "register-form"}
    >
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {mode === "register" && (
        <>
          <div>
            <label
              htmlFor="auth-name"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
            >
              Full Name *
            </label>
            <input
              id="auth-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ayesha Khan"
              className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="auth-phone"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
            >
              Mobile Number *
            </label>
            <input
              id="auth-phone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03XX-XXXXXXX"
              className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
            />
          </div>
        </>
      )}

      <div>
        <label
          htmlFor="auth-email"
          className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
        >
          Email Address *
        </label>
        <input
          id="auth-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="auth-password"
          className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#113222]"
        >
          Password *
        </label>
        <input
          id="auth-password"
          type="password"
          required
          minLength={mode === "register" ? 8 : 6}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={mode === "register" ? "At least 8 characters" : "Your password"}
          className="w-full rounded-xl border border-[#113222]/20 px-3.5 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#113222] px-6 py-3 text-sm font-semibold text-[#F7F5EF] transition hover:bg-[#123F34] disabled:opacity-60"
      >
        {mode === "login" ? (
          <>
            <Lock className="h-4 w-4 text-[#DFC186]" />
            <span>{submitting ? "Signing In..." : "Sign In"}</span>
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4 text-[#DFC186]" />
            <span>{submitting ? "Creating Account..." : "Create Customer Account"}</span>
          </>
        )}
      </button>

      <div className="border-t border-[#113222]/10 pt-4 text-center text-xs text-[#4D5C55]">
        {mode === "login" ? (
          <>
            New to Jageer Real Estate?{" "}
            <Link href="/register" className="font-semibold text-[#113222] underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#113222] underline">
              Sign in here
            </Link>
          </>
        )}
      </div>
    </form>
  );
}
