"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { Check, CheckCheck, Clock3, MapPin, X } from "lucide-react";
import {
  api,
  formatDateTime,
  money,
  type Order,
  type OrderStatus,
} from "@/lib/pizzahub";
import { EmptyState, SectionHeader, Spinner, StatusBadge } from "./ui";

function OrderRow({
  order,
  children,
}: {
  order: Order;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
        {order.productImage && (
          <Image
            src={order.productImage}
            alt=""
            fill
            unoptimized
            sizes="64px"
            className="object-cover"
          />
        )}
      </div>
      <div className="min-w-[180px] flex-1">
        <p className="font-semibold">{order.productName}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {order.quantity} × {money(order.price)} · {formatDateTime(order.createdAt)}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {order.customerName} · {order.customerEmail}
        </p>
        {(order.deliveryDate || order.deliveryAddress) && (
          <p className="mt-1 flex items-start gap-1 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              {order.deliveryDate ? `Deliver ${order.deliveryDate}` : "Deliver"}
              {order.deliveryAddress ? ` · ${order.deliveryAddress}` : ""}
            </span>
          </p>
        )}
      </div>
      <div className="text-right">
        <p className="font-bold">{money(order.total)}</p>
        <div className="mt-1 flex flex-wrap items-center justify-end gap-1.5">
          <StatusBadge status={order.status} />
          {order.paymentStatus === "paid" && <StatusBadge status="paid" />}
        </div>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function CustomerOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ data: Order[] }>("/api/orders/my");
      setOrders(result.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const cancel = async (order: Order) => {
    if (!window.confirm(`Cancel your order of ${order.productName}?`)) return;
    try {
      await api(`/api/orders/${order.id}/cancel`, { method: "PATCH" });
      toast.success("Order cancelled.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel order.");
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="My Orders"
        description="Track every pizza you have ordered and its live status."
      />
      {loading ? (
        <Spinner label="Loading your orders…" />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          body="Your pizza orders will show up here with their status."
          action={
            <Link
              href="/browse-pizza"
              className="inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Browse pizza
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order}>
              {order.status === "pending" && (
                <button
                  type="button"
                  onClick={() => void cancel(order)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                >
                  <X className="size-3.5" aria-hidden="true" /> Cancel
                </button>
              )}
            </OrderRow>
          ))}
        </div>
      )}
    </div>
  );
}

const FILTERS: Array<{ key: "all" | OrderStatus; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Rejected" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export function VendorOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ data: Order[] }>("/api/vendor/orders");
      setOrders(result.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  type VendorOrderAction = "accept" | "reject" | "cancel" | "complete";

  const act = async (order: Order, action: VendorOrderAction) => {
    const labels: Record<VendorOrderAction, string> = {
      accept: "accept",
      reject: "reject",
      cancel: "cancel",
      complete: "complete",
    };
    const doneLabels: Record<VendorOrderAction, string> = {
      accept: "accepted",
      reject: "rejected",
      cancel: "cancelled",
      complete: "completed",
    };
    if (!window.confirm(`Are you sure you want to ${labels[action]} this order?`)) return;
    try {
      await api(`/api/vendor/orders/${order.id}/${action}`, { method: "PATCH" });
      toast.success(`Order ${doneLabels[action]}.`);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update order.");
    }
  };

  const visible =
    filter === "all" ? orders : orders.filter((order) => order.status === filter);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Incoming Orders"
        description="Paid customer orders for your pizzas. Accept or reject pending orders and complete accepted ones."
      />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => {
          const count =
            item.key === "all"
              ? orders.length
              : orders.filter((order) => order.status === item.key).length;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                filter === item.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-accent"
              }`}
            >
              {item.label} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <Spinner label="Loading incoming orders…" />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No orders in this view"
          body="When customers order your pizzas, the requests land here."
        />
      ) : (
        <div className="space-y-3">
          {visible.map((order) => (
            <OrderRow key={order.id} order={order}>
              {order.status === "pending" && (
                <>
                  <button
                    type="button"
                    onClick={() => void act(order, "accept")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Check className="size-3.5" aria-hidden="true" /> Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => void act(order, "reject")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                  >
                    <X className="size-3.5" aria-hidden="true" /> Reject
                  </button>
                </>
              )}
              {order.status === "accepted" && (
                <>
                  <button
                    type="button"
                    onClick={() => void act(order, "complete")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                  >
                    <CheckCheck className="size-3.5" aria-hidden="true" /> Complete
                  </button>
                  <button
                    type="button"
                    onClick={() => void act(order, "cancel")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                  >
                    <X className="size-3.5" aria-hidden="true" /> Cancel
                  </button>
                </>
              )}
              {order.status === "pending" && (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock3 className="size-3.5" aria-hidden="true" /> Awaiting your reply
                </span>
              )}
            </OrderRow>
          ))}
        </div>
      )}
    </div>
  );
}
