"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  CalendarDays,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { api, money } from "@/lib/pizzahub";

function todayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function OrderForm({
  productId,
  price,
}: {
  productId: string;
  price: number;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [quantity, setQuantity] = useState(1);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [loading, setLoading] = useState(false);

  const today = todayISO();
  const total = Math.round(price * quantity * 100) / 100;

  const placeOrder = async () => {
    if (isPending || loading) return;
    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/pizza/${productId}`)}`);
      return;
    }
    if (!deliveryDate) {
      toast.error("Choose a delivery date.");
      return;
    }
    if (deliveryDate < today) {
      toast.error("Delivery date cannot be in the past.");
      return;
    }
    if (deliveryAddress.trim().length < 10) {
      toast.error("Enter a complete delivery address (at least 10 characters).");
      return;
    }

    setLoading(true);
    try {
      const result = await api<{ url: string }>("/api/stripe/create-order-checkout", {
        method: "POST",
        body: JSON.stringify({
          productId,
          quantity,
          deliveryDate,
          deliveryAddress: deliveryAddress.trim(),
        }),
      });
      if (!result.url) throw new Error("Stripe did not return a checkout link.");
      window.location.assign(result.url);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not start checkout.";
      toast.error(message);
      if (message.toLowerCase().includes("sign in")) {
        router.push("/login");
      }
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background p-2">
        <span className="pl-2 text-sm font-medium text-muted-foreground">
          Quantity
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            aria-label="Decrease quantity"
            className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-6 text-center text-sm font-bold">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(20, value + 1))}
            aria-label="Increase quantity"
            className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-accent"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <CalendarDays className="size-4 text-primary" aria-hidden="true" />
          Delivery date
        </span>
        <input
          type="date"
          value={deliveryDate}
          min={today}
          onChange={(event) => setDeliveryDate(event.target.value)}
          required
          className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
        />
      </label>

      <label className="block space-y-1.5">
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <MapPin className="size-4 text-primary" aria-hidden="true" />
          Delivery address
        </span>
        <textarea
          value={deliveryAddress}
          onChange={(event) => setDeliveryAddress(event.target.value)}
          rows={3}
          maxLength={500}
          placeholder="House / street, area, city and any delivery notes"
          required
          className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
      </label>

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Order total</span>
        <span className="text-xl font-bold text-primary">{money(total)}</span>
      </div>

      <button
        type="button"
        onClick={() => void placeOrder()}
        disabled={loading || isPending}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-red-600/20 transition hover:bg-primary/90 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Lock className="size-4" />
        )}
        {loading ? "Redirecting to Stripe…" : `Pay ${money(total)} with Stripe`}
      </button>

      <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-xs text-muted-foreground">
        <ShoppingBag className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          You will be redirected to Stripe Checkout. Your order is created
          automatically once the payment is verified — no cash on delivery.
        </span>
      </div>
    </div>
  );
}
