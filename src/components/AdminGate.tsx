"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  signOutAdmin,
  verifyAdminSession,
  type AdminSessionResult,
} from "@/lib/supabase/admin-auth";

interface AdminContextValue {
  email: string;
  userId: string;
  onSignOut: () => Promise<void>;
}

export function AdminGate({
  children,
}: {
  children: (ctx: AdminContextValue) => React.ReactNode;
}) {
  const router = useRouter();
  const [session, setSession] = useState<AdminSessionResult | null>(null);

  useEffect(() => {
    let active = true;
    verifyAdminSession().then((res) => {
      if (!active) return;
      if (res.state === "unauthenticated" || res.state === "unconfigured") {
        router.replace("/admin/login");
        return;
      }
      if (res.state === "forbidden") {
        router.replace("/403");
        return;
      }
      setSession(res);
    });
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSignOut() {
    await signOutAdmin();
    router.replace("/admin/login");
  }

  if (!session || session.state !== "admin" || !session.userId) {
    return (
      <main className="w-full flex-1 bg-cream-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-8 text-center">
            <p className="text-sm uppercase tracking-wider text-press-black">
              Verifying admin session...
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      {children({
        email: session.email ?? "owner",
        userId: session.userId,
        onSignOut: handleSignOut,
      })}
    </>
  );
}
