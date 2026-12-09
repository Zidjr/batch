"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInAdmin, verifyAdminSession } from "@/lib/supabase/admin-auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AdminLoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    verifyAdminSession().then((res) => {
      if (!active) return;
      if (res.state === "admin") {
        router.replace("/admin");
      } else if (res.state === "forbidden") {
        router.replace("/403");
      }
    });
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const { session, error: signInErr } = await signInAdmin(email, password);
    setSubmitting(false);

    if (signInErr) {
      setError(signInErr);
      return;
    }

    if (session.state === "admin") {
      router.replace("/admin");
      return;
    }

    if (session.state === "forbidden") {
      router.replace("/403");
      return;
    }

    setError("Unable to verify session.");
  }

  return (
    <main className="w-full flex-1 bg-cream-white">
      <div className="max-w-md mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-6">
        <div className="space-y-2 border-b border-carbon/15 pb-5">
          <p className="text-xs uppercase tracking-widest text-press-black">
            Batch Control Room
          </p>
          <h1 className="font-display font-black text-4xl sm:text-5xl leading-[0.88] tracking-[0.02em] uppercase text-carbon">
            Admin Sign In
          </h1>
        </div>

        {!configured && (
          <div className="bg-soft-grey rounded-[6px] border border-carbon/20 p-4 text-xs text-press-black leading-relaxed">
            Supabase is running with placeholder environment values. Connect the
            owner&apos;s Supabase project URL and anon key to enable live admin
            sign-in.
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4"
        >
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              Owner Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-brick-red">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-4 pt-2">
            <button
              type="submit"
              disabled={submitting || !configured}
              className="px-7 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-sm uppercase tracking-wider disabled:opacity-50 cursor-pointer hover:bg-cream-white/70 transition-colors"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>

            <Link
              href="/shop"
              className="text-xs uppercase tracking-wider text-press-black hover:text-brick-red"
            >
              Back to Shop
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
