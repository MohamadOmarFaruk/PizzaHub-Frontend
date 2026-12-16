"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  BadgeCheck,
  CircleAlert,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { api, money, type Order } from "@/lib/pizzahub";

type VerifyResult = {
  premium?: boolean;
  order?: Order;
  alreadyVerified?: boolean;
  message: string;
  payment?: { amount: number; currency: string; sessionId: string; verifiedAt: string };
};

function SuccessContent() {
  const params = useSearchParams();
  const router = useRouter();
  const sessionId = params.get("session_id") || "";
  const isOrder = params.get("type") === "order";
  const { refetch } = useSession();
  const [state, setState] = useState<"verifying" | "success" | "error">("verifying");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<VerifyResult | null>(null);

  const verify = useCallback(async () => {
    if (!sessionId) {
      setState("error");
      setMessage("Missing Stripe checkout session ID.");
      return;
    }
    setState("verifying");
    setMessage("");
    try {
      const data = await api<VerifyResult>(
        isOrder ? "/api/stripe/verify-order-payment" : "/api/stripe/verify-payment",
        {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        },
      );
      setResult(data);
      setState("success");
      await refetch();
      router.refresh();
    } catch (error) {
      setState("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "We could not verify this payment yet.",
      );
    }
  }, [sessionId, isOrder, refetch, router]);

  useEffect(() => {
    void verify();
  }, [verify]);

  const order = result?.order;

  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-7 text-center shadow-xl sm:p-10">
        {state === "verifying" && (
          <>
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Loader2 className="size-7 animate-spin" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-2xl font-bold">Verifying your payment</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Stripe accepted the payment. PizzaHub is now confirming it with the
              server — please keep this page open.
            </p>
          </>
        )}

        {state === "success" && (
          <>
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <BadgeCheck className="size-7" aria-hidden="true" />
            </span>

            {isOrder ? (
              <>
                <h1 className="mt-5 text-2xl font-bold">Order confirmed</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {result?.message || "Payment confirmed. Your order has been placed."}
                </p>
                {order && (
                  <div className="mt-5 space-y-2 rounded-xl border border-border bg-background p-4 text-left text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold">{order.productName}</span>
                      <span className="font-bold text-primary">{money(order.total)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {order.quantity} × {money(order.price)} · Payment{" "}
                      <span className="font-semibold capitalize">{order.paymentStatus}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Delivery date: <span className="font-medium text-foreground">{order.deliveryDate || "—"}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Delivery address: <span className="font-medium text-foreground">{order.deliveryAddress || "—"}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Status: <span className="font-semibold capitalize text-amber-600 dark:text-amber-400">{order.status}</span>{" "}
                      — the vendor will accept or reject your order shortly.
                    </p>
                  </div>
                )}
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/dashboard/orders"
                    className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                  >
                    View my orders
                  </Link>
                  <Link
                    href="/browse-pizza"
                    className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-accent"
                  >
                    Browse more pizzas
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h1 className="mt-5 text-2xl font-bold">Premium activated</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {result?.message || "Your Vendor Premium is now active."}{" "}
                  {result?.payment
                    ? `Payment of ${money(result.payment.amount, result.payment.currency?.toUpperCase() || "USD")} verified.`
                    : ""}
                </p>
                <div className="mt-5 rounded-xl border border-border bg-background p-4 text-left text-sm">
                  <div className="flex items-center gap-2 font-semibold">
                    <ShieldCheck className="size-4 text-emerald-500" aria-hidden="true" />
                    Lifetime access
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    You will not be charged again for Vendor Premium. Start adding
                    pizzas right away — every listing still goes through admin
                    approval.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/dashboard/products/new"
                    className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                  >
                    Add your first pizza
                  </Link>
                  <Link
                    href="/dashboard/premium"
                    className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-accent"
                  >
                    View Premium status
                  </Link>
                </div>
              </>
            )}
          </>
        )}

        {state === "error" && (
          <>
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <CircleAlert className="size-7" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-2xl font-bold">Verification pending</h1>
            <p className="mt-2 text-sm text-muted-foreground">{message}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              If money was taken, retry safely — verification is idempotent and
              will never charge you twice.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => void verify()}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                <RefreshCw className="size-4" aria-hidden="true" /> Retry verification
              </button>
              <Link
                href={isOrder ? "/dashboard/orders" : "/dashboard/premium"}
                className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-accent"
              >
                Go to dashboard
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm text-muted-foreground">
          Loading…
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
