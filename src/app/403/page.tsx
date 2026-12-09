"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOutAdmin } from "@/lib/supabase/admin-auth";

export default function ForbiddenPage() {
  const router = useRouter();

  async function handleSignOut() {
    await signOutAdmin();
    router.replace("/admin/login");
  }

  return (
    <main className="w-full flex-1 bg-cream-white">
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 space-y-6">
        <div className="bg-soft-grey rounded-[6px] border border-brick-red p-8 space-y-4">
          <p className="text-xs uppercase tracking-widest text-brick-red">
            Access Denied
          </p>
          <h1 className="font-display font-black text-4xl sm:text-5xl leading-[0.88] tracking-[0.02em] uppercase text-carbon">
            403 — Forbidden
          </h1>
          <p className="text-sm text-press-black leading-relaxed">
            This account does not have server-verified administrator
            privileges. Admin access is enforced by Supabase Auth and Postgres
            Row-Level Security.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-cream-white/80"
            >
              Sign Out
            </button>
            <Link
              href="/shop"
              className="px-6 py-2.5 rounded-[100px] border border-carbon/25 text-carbon bg-cream-white text-xs uppercase tracking-wider"
            >
              Return to Shop
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
