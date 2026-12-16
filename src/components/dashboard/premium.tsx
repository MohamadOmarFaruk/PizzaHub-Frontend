"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
  Sparkles,
  Webhook,
} from "lucide-react";
import { api, formatDate, money } from "@/lib/pizzahub";
import { SectionHeader, Spinner, StatusBadge } from "./ui";

type PremiumTransaction = {
  id: string;
  plan: string;
  amount: number;
  currency: string;
  status: string;
  stripeSessionId: string;
  createdAt: string;
  paidAt: string | null;
};

export default function PremiumStatus({ premium }: { premium: boolean }) {
  const [payments, setPayments] = useState<PremiumTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);

  const load = useCallback(async () => {
    if (!premium) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const result = await api<{ data: PremiumTransaction[] }>("/api/vendor/transactions");
      setPayments(result.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load transactions.");
    } finally {
      setLoading(false);
    }
  }, [premium]);

  useEffect(() => {
    void load();
  }, [load]);

  const checkout = async () => {
    setRedirecting(true);
    try {
      const result = await api<{ url: string }>("/api/stripe/create-checkout-session", {
        method: "POST",
      });
      if (!result.url) throw new Error("Stripe did not return a checkout URL.");
      window.location.href = result.url;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start checkout.",
      );
      setRedirecting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Premium Status"
        description="Vendor Premium is a one-time, lifetime purchase that unlocks unlimited menu items."
      />

      {premium ? (
        <div className="overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-card to-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500 text-white">
              <BadgeCheck className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                Active
              </p>
              <h2 className="text-2xl font-bold">Premium Vendor</h2>
            </div>
          </div>
          <p className="mt-4 max-w-xl text-sm text-muted-foreground">
            Your lifetime Premium is active. You can list unlimited menu items and
            your items are highlighted as Featured across PizzaHub. Every item is
            still reviewed by an admin before it goes public.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {["Unlimited items", "Lifetime access", "Featured badge"].map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm">
                <CheckCircle2 className="size-4 text-emerald-500" aria-hidden="true" />
                {item}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="overflow-hidden rounded-3xl border border-primary/25 bg-card">
            <div className="bg-gradient-to-br from-red-600 via-red-500 to-orange-500 p-7 text-white">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                <Sparkles className="size-3.5" aria-hidden="true" /> Lifetime
              </span>
              <h2 className="mt-4 text-3xl font-bold">Unlock unlimited listings</h2>
              <p className="mt-2 max-w-md text-sm text-white/85">
                A single payment removes the 3-item free plan limit forever. No
                subscriptions, no renewals.
              </p>
            </div>
            <div className="space-y-4 p-7">
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold">$50</span>
                <span className="pb-1 text-sm text-muted-foreground">one-time</span>
              </div>
              <ul className="space-y-2.5 text-sm">
                {[
                  "Unlimited menu items (free plan allows 3 active items)",
                  "Featured badge on your approved items",
                  "Multi-image uploads and location-based discovery",
                  "Lifetime access — pay once, never again",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => void checkout()}
                disabled={redirecting}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-red-600/20 transition hover:bg-primary/90 disabled:opacity-60"
              >
                {redirecting ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" aria-hidden="true" />}
                {redirecting ? "Opening Stripe…" : "Activate Premium"}
              </button>
              <p className="text-center text-xs text-muted-foreground">
                You will be redirected to Stripe Checkout. Your account email is
                filled in automatically.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {[
              { icon: ShieldCheck, title: "Verified twice", body: "Premium activates after the success page verifies the session with Stripe, or when the signed webhook arrives first." },
              { icon: Webhook, title: "Signed webhook", body: "Stripe events are checked against the webhook signing secret, so only genuine payments can activate Premium." },
              { icon: BadgeCheck, title: "One purchase", body: "Once Premium is active the upgrade option disappears — you can never be charged twice." },
            ].map((item) => (
              <div key={item.title} className="card-surface flex gap-3 p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {premium && (
        <div className="card-surface p-5">
          <h2 className="font-semibold">Payment history</h2>
          {loading ? (
            <Spinner label="Loading transactions…" />
          ) : payments.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No transactions recorded yet.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {payments.map((payment) => (
                <div key={payment.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm">
                  <div>
                    <p className="font-semibold">{money(payment.amount, payment.currency?.toUpperCase() || "USD")}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(payment.createdAt)} · {payment.stripeSessionId.slice(0, 18)}…
                    </p>
                  </div>
                  <StatusBadge status={payment.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
