"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  fetchAdminMessages,
  updateMessageStatus,
} from "@/lib/supabase/admin-crud";
import type { ContactMessage, MessageStatus } from "@/types/database";

export function AdminMessagesTab() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    const res = await fetchAdminMessages();
    if (res.error) setError(res.error);
    setMessages(res.data);
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadMessages();
    });
  }, [loadMessages]);

  return (
    <section className="space-y-4">
      <h2 className="text-2xl text-carbon uppercase">Messages Inbox</h2>
      {error && (
        <p role="alert" className="text-xs text-brick-red">
          {error}
        </p>
      )}
      {messages.length === 0 ? (
        <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-8 text-sm text-press-black">
          No customer messages yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => {
            const digits = msg.phone.replace(/[^0-9]/g, "");
            const waDigits = digits.startsWith("0")
              ? `20${digits.slice(1)}`
              : digits;
            return (
              <div
                key={msg.id}
                data-testid={`admin-message-${msg.id}`}
                className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-base text-carbon">
                    {msg.name} · {msg.phone}
                  </p>
                  <p className="text-sm text-press-black">{msg.text}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={msg.status}
                    onChange={async (e) => {
                      await updateMessageStatus(
                        msg.id,
                        e.target.value as MessageStatus
                      );
                      await loadMessages();
                    }}
                    className="px-3 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>

                  {waDigits && (
                    <a
                      href={`https://wa.me/${waDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-1.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider"
                    >
                      Reply via WhatsApp
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
