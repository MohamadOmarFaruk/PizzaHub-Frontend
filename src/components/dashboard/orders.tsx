"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { Check, Clock3, MapPin, MessageSquare, X } from "lucide-react";
import {
  api,
  formatDate,
  formatDateTime,
  money,
  type Order,
  type OrderStatus,
} from "@/lib/pizzahub";
import { EmptyState, SectionHeader, Spinner, StatusBadge } from "./ui";

const TIMELINE_COPY: Record<string, string> = {
  pending: "Order placed — waiting for the restaurant",
  accepted: "Accepted by the restaurant",
  rejected: "Rejected by the restaurant",
  cancelled: "Cancelled",
};

function OrderTimeline({ order }: { order: Order }) {
  const history = order.statusHistory?.length
    ? order.statusHistory
    : [{ status: order.status, at: order.createdAt, by: "" }];

  return (
    <ol className="mt-3 space-y-2 border-l-2 border-border pl-4">
      {history.map((entry, index) => (
        <li key={`${entry.status}-${index}`} className="relative text-xs">
          <span
            className={`absolute -left-[21px] top-1 size-2.5 rounded-full ring-2 ring-card ${
              index === history.length - 1 ? "bg-primary" : "bg-muted-foreground/50"
            }`}
            aria-hidden="true"
          />
          <p className="font-medium text-foreground">
            {TIMELINE_COPY[entry.status] || entry.status}
          </p>
          <p className="text-muted-foreground">{formatDateTime(entry.at)}</p>
        </li>
      ))}
    </ol>
  );
}

function OrderRow({
  order,
  children,
}: {
  order: Order;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
          {order.itemImage && (
            <Image
              src={order.itemImage}
              alt=""
              fill
              unoptimized
              sizes="64px"
              className="object-cover"
            />
          )}
        </div>
        <div className="min-w-[180px] flex-1">
          <p className="font-semibold">{order.itemName}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {money(order.price)} · placed {formatDate(order.createdAt)} · ref #
            {order.id.slice(-6).toUpperCase()}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {order.customerName} · {order.customerEmail}
          </p>
          {order.vendorName && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              Vendor: {order.vendorName}
            </p>
          )}
          {(order.deliveryDate || order.deliveryAddress) && (
            <p className="mt-1 flex items-start gap-1 text-xs text-muted-foreground">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>
                {order.deliveryDate ? `Deliver ${order.deliveryDate}` : "Deliver"}
                {order.deliveryAddress ? ` · ${order.deliveryAddress}` : ""}
              </span>
            </p>
          )}
          {order.message && (
            <p className="mt-1 flex items-start gap-1 text-xs italic text-muted-foreground">
              <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
              “{order.message}”
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="font-bold">{money(order.price)}</p>
          <div className="mt-1 flex flex-wrap items-center justify-end gap-1.5">
            <StatusBadge status={order.status} />
          </div>
        </div>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
      <OrderTimeline order={order} />
    </div>
  );
}

export function CustomerOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<"" | OrderStatus>("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const query = status ? `?status=${status}` : "";
      const result = await api<{ data: Order[] }>(`/api/orders${query}`);
      setOrders(result.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  const cancel = async (order: Order) => {
    const retryingRefund = order.paymentStatus === "refund_pending";
    if (
      !window.confirm(
        retryingRefund
          ? `Retry the refund for ${order.itemName}?`
          : `Cancel your order of ${order.itemName}?`,
      )
    ) return;
    try {
      await api(`/api/orders/${order.id}/cancel`, { method: "PATCH" });
      toast.success(
        order.paymentProvider === "stripe"
          ? "Order cancelled and refund requested."
          : "Order cancelled.",
      );
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel the order.");
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="My Orders"
        description="Every order you placed and its live status timeline."
        action={
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as "" | OrderStatus)}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary"
            aria-label="Filter orders by status"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        }
      />
      {loading ? (
        <Spinner label="Loading your orders…" />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          body="Your orders will show up here with an accept/reject timeline."
          action={
            <Link
              href="/browse-pizza"
              className="inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Browse the menu
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order}>
              {(order.status === "pending" ||
                (order.status === "cancelled" &&
                  order.paymentStatus === "refund_pending")) && (
                <button
                  type="button"
                  onClick={() => void cancel(order)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  {order.paymentStatus === "refund_pending"
                    ? "Retry refund"
                    : "Cancel"}
                </button>
              )}
            </OrderRow>
          ))}
        </div>
      )}
    </div>
  );
}

export function VendorOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("status", filter);
      if (search.trim()) params.set("search", search.trim());
      const result = await api<{ data: Order[] }>(
        `/api/vendor/orders${params.toString() ? `?${params}` : ""}`,
      );
      setOrders(result.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (order: Order, action: "accept" | "reject") => {
    const retryingRefund =
      action === "reject" &&
      order.status === "rejected" &&
      order.paymentStatus === "refund_pending";
    if (
      !window.confirm(
        retryingRefund
          ? `Retry the refund for ${order.itemName}?`
          : `Are you sure you want to ${action} this order?`,
      )
    ) return;
    try {
      const result = await api<{ message: string }>(
        `/api/vendor/orders/${order.id}`,
        {
        method: "PATCH",
        body: JSON.stringify({ action }),
        },
      );
      toast.success(result.message || `Order ${action}ed.`);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the order.");
    }
  };

  const filters: Array<{ key: "all" | OrderStatus; label: string }> = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "accepted", label: "Accepted" },
    { key: "rejected", label: "Rejected" },
    { key: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Incoming Orders"
        description="Customer orders for your items. Accept or reject each pending request."
      />

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by item or customer…"
          className="h-10 w-full max-w-xs rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary"
        />
        {filters.map((item) => (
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
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner label="Loading incoming orders…" />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders in this view"
          body="When customers order your items, the requests land here."
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order}>
              {order.status === "pending" ||
              (order.status === "rejected" &&
                order.paymentStatus === "refund_pending") ? (
                <>
                  {order.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => void act(order, "accept")}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="size-3.5" aria-hidden="true" /> Accept
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void act(order, "reject")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                    {order.paymentStatus === "refund_pending"
                      ? "Retry refund"
                      : "Reject"}
                  </button>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock3 className="size-3.5" aria-hidden="true" /> Awaiting your reply
                  </span>
                </>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock3 className="size-3.5" aria-hidden="true" /> Handled
                </span>
              )}
            </OrderRow>
          ))}
        </div>
      )}
    </div>
  );
}
