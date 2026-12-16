"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Loader2,
  LogIn,
  MapPin,
  Send,
  ShoppingBag,
  Store,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { api, money } from "@/lib/pizzahub";

function toISODate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function OrderForm({
  itemId,
  price,
  itemName,
}: {
  itemId: string;
  price: number;
  itemName: string;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "restaurant" | "stripe"
  >("restaurant");
  const [loading, setLoading] = useState(false);
  const [placed, setPlaced] = useState(false);

  const today = new Date();
  const minDate = toISODate(today);
  const maxDate = toISODate(new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000));
  const role = (session?.user as { role?: string } | undefined)?.role;

  const placeOrder = async () => {
    if (isPending || loading) return;
    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/menu/${itemId}`)}`);
      return;
    }
    if (role !== "customer") {
      toast.error("Only customer accounts can place orders.");
      return;
    }
    if (!deliveryDate) {
      toast.error("Choose a delivery date.");
      return;
    }
    if (deliveryDate < minDate) {
      toast.error("Delivery date cannot be in the past.");
      return;
    }
    if (deliveryAddress.trim().length < 10) {
      toast.error("Enter a complete delivery address (at least 10 characters).");
      return;
    }

    setLoading(true);
    try {
      const orderDetails = {
        itemId,
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
        message: message.trim(),
      };

      if (paymentMethod === "stripe") {
        const result = await api<{ url: string }>(
          "/api/stripe/create-order-checkout-session",
          {
            method: "POST",
            body: JSON.stringify(orderDetails),
          },
        );
        const checkoutUrl = new URL(result.url);
        if (
          checkoutUrl.protocol !== "https:" ||
          checkoutUrl.hostname !== "checkout.stripe.com"
        ) {
          throw new Error("Stripe returned an invalid checkout URL.");
        }
        window.location.assign(checkoutUrl.href);
        return;
      }

      const result = await api<{ message: string }>("/api/orders", {
        method: "POST",
        body: JSON.stringify(orderDetails),
      });
      setPlaced(true);
      setDeliveryAddress("");
      setMessage("");
      toast.success(result.message || "Order placed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not place the order.");
    } finally {
      setLoading(false);
    }
  };

  if (placed) {
    return (
      <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 text-center">
        <CheckCircle2 className="mx-auto size-9 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <p className="font-semibold">Order requested</p>
        <p className="mx-auto max-w-sm text-sm text-muted-foreground">
          {itemName} is on its way to the kitchen. The restaurant will accept or
          reject your order shortly — follow it from your dashboard.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link
            href="/dashboard/orders"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            View my orders
          </Link>
          <button
            type="button"
            onClick={() => setPlaced(false)}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-accent"
          >
            Place another order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <label className="block space-y-1.5">
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <CalendarDays className="size-4 text-primary" aria-hidden="true" />
          Delivery date
        </span>
        <input
          type="date"
          value={deliveryDate}
          min={minDate}
          max={maxDate}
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
          placeholder="House / street, area, city"
          required
          className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
      </label>

      <label className="block space-y-1.5">
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <ShoppingBag className="size-4 text-primary" aria-hidden="true" />
          Message to the restaurant{" "}
          <span className="text-xs font-normal text-muted-foreground">(optional)</span>
        </span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={2}
          maxLength={500}
          placeholder="Extra napkins, no onions, ring the bell twice…"
          className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
      </label>

      <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2.5 text-sm">
        <span className="text-muted-foreground">Order total</span>
        <span className="text-xl font-bold text-primary">{money(price)}</span>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Payment method</legend>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPaymentMethod("restaurant")}
            aria-pressed={paymentMethod === "restaurant"}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-medium transition ${
              paymentMethod === "restaurant"
                ? "border-primary bg-primary/5 text-primary"
                : "border-border hover:bg-accent"
            }`}
          >
            <Store className="size-4" aria-hidden="true" />
            Pay restaurant
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod("stripe")}
            aria-pressed={paymentMethod === "stripe"}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-medium transition ${
              paymentMethod === "stripe"
                ? "border-primary bg-primary/5 text-primary"
                : "border-border hover:bg-accent"
            }`}
          >
            <CreditCard className="size-4" aria-hidden="true" />
            Pay with Stripe
          </button>
        </div>
      </fieldset>

      <button
        type="button"
        onClick={() => void placeOrder()}
        disabled={loading || isPending}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-red-600/20 transition hover:bg-primary/90 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : session?.user ? (
          <Send className="size-4" aria-hidden="true" />
        ) : (
          <LogIn className="size-4" aria-hidden="true" />
        )}
        {loading
          ? paymentMethod === "stripe"
            ? "Opening secure checkout…"
            : "Sending request…"
          : session?.user
            ? paymentMethod === "stripe"
              ? "Continue to payment"
              : "Place order"
            : "Log in to order"}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        {paymentMethod === "stripe"
          ? "You will pay securely with Stripe. The restaurant receives your order after payment is verified."
          : "No online payment is required. The restaurant reviews and accepts your order directly."}
      </p>
    </div>
  );
}
