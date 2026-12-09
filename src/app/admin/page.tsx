"use client";

import { AdminGate } from "@/components/AdminGate";

export default function AdminDashboardPage() {
  return (
    <AdminGate>
      {({ email, onSignOut }) => (
        <main className="w-full flex-1 bg-cream-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-carbon/15 pb-6">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-widest text-press-black">
                  Server-Verified Admin Session
                </p>
                <h1 className="font-display font-black text-4xl sm:text-6xl leading-[0.88] tracking-[0.02em] uppercase text-carbon">
                  Admin Control Room
                </h1>
                <p
                  data-testid="admin-verified-email"
                  className="text-xs text-press-black"
                >
                  Signed in as {email}
                </p>
              </div>

              <button
                type="button"
                data-testid="admin-signout"
                onClick={onSignOut}
                className="px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-soft-grey self-start sm:self-auto"
              >
                Sign Out
              </button>
            </div>

            <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-2">
              <h2 className="text-xl text-carbon uppercase">
                Stage 4 Role Gate Active
              </h2>
              <p className="text-sm text-press-black">
                Admin access is verified server-side via Supabase Auth JWT and
                the Postgres `get_my_admin_status()` check. Order pipeline,
                payment verification, proof upload, and full catalogue CRUD
                modules follow in Stages 5–8.
              </p>
            </div>
          </div>
        </main>
      )}
    </AdminGate>
  );
}
