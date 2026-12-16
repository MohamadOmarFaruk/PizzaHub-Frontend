"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  PackageSearch,
  ShoppingBag,
  Store,
  Users,
  XCircle,
} from "lucide-react";
import {
  api,
  formatDate,
  money,
  type MenuItem,
  type Order,
} from "@/lib/pizzahub";
import { EmptyState, SectionHeader, Spinner, StatCard, StatusBadge } from "./ui";

type CustomerStats = {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
  recent: Order[];
};

type VendorOrderStats = {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
  revenue: number;
  recent: Order[];
};

type AdminStats = {
  users: { total: number; vendors: number; customers: number; admins: number; blocked: number };
  items: { total: number; pending: number; approved: number; rejected: number; inactive: number };
  orders: { total: number; pending: number; accepted: number; rejected: number; cancelled: number };
  premiumVendors: number;
  transactions: { count: number; revenue: number };
  charts: {
    ordersByDay: { date: string; count: number }[];
    itemsByCategory: { category: string; count: number }[];
  };
};

function BarChart({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className="card-surface p-5">
      <div className="mb-4 flex items-center gap-2">
        <BarChart3 className="size-4 text-primary" aria-hidden="true" />
        <h2 className="font-semibold">{title}</h2>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No data yet.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="truncate font-medium">{row.label}</span>
                <span className="shrink-0 text-muted-foreground">{row.value}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-orange-500 transition-all duration-500"
                  style={{ width: `${Math.max(row.value ? 6 : 0, (row.value / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Overview({
  role,
  name,
  premium,
}: {
  role: string;
  name: string;
  premium: boolean;
}) {
  const [customerStats, setCustomerStats] = useState<CustomerStats | null>(null);
  const [vendorOrders, setVendorOrders] = useState<VendorOrderStats | null>(null);
  const [vendorItems, setVendorItems] = useState<MenuItem[] | null>(null);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loads = async () => {
      try {
        if (role === "admin") {
          const result = await api<{ data: AdminStats }>("/api/admin/stats");
          if (active) setAdminStats(result.data);
        } else if (role === "vendor") {
          const [orders, items] = await Promise.all([
            api<{ data: VendorOrderStats }>("/api/vendor/orders/stats"),
            api<{ data: MenuItem[] }>("/api/vendor/menu-items"),
          ]);
          if (active) {
            setVendorOrders(orders.data);
            setVendorItems(items.data || []);
          }
        } else {
          const result = await api<{ data: CustomerStats }>("/api/orders/stats");
          if (active) setCustomerStats(result.data);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error ? loadError.message : "Could not load stats.",
          );
        }
      }
    };

    void loads();
    return () => {
      active = false;
    };
  }, [role]);

  const vendorPendingItems = (vendorItems || []).filter((item) => item.status === "pending").length;
  const vendorApprovedItems = (vendorItems || []).filter((item) => item.status === "approved").length;

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`Welcome back, ${name.split(" ")[0] || "friend"}`}
        description={
          role === "admin"
            ? "Marketplace health and activity at a glance."
            : role === "vendor"
              ? "Your menu, incoming orders and revenue in one place."
              : "Your orders and account overview."
        }
      />

      {error && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {role === "customer" && (
        <>
          {!customerStats ? (
            <Spinner />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total orders" value={customerStats.total} icon={<ShoppingBag className="size-5" />} />
                <StatCard label="Pending" value={customerStats.pending} icon={<Clock3 className="size-5" />} hint="Awaiting vendor" />
                <StatCard label="Accepted" value={customerStats.accepted} icon={<CheckCircle2 className="size-5" />} hint="In the kitchen" />
                <StatCard label="Rejected / cancelled" value={customerStats.rejected + customerStats.cancelled} icon={<XCircle className="size-5" />} />
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <BarChart
                  title="Your orders by status"
                  rows={[
                    { label: "Pending", value: customerStats.pending },
                    { label: "Accepted", value: customerStats.accepted },
                    { label: "Rejected", value: customerStats.rejected },
                    { label: "Cancelled", value: customerStats.cancelled },
                  ]}
                />

                <div className="card-surface p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold">Recent orders</h2>
                    <Link href="/dashboard/orders" className="text-sm font-semibold text-primary hover:underline">
                      View all
                    </Link>
                  </div>
                  {customerStats.recent.length === 0 ? (
                    <EmptyState
                      title="No orders yet"
                      body="Browse the menu and place your first order."
                      action={
                        <Link href="/browse-pizza" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                          Browse the menu
                        </Link>
                      }
                    />
                  ) : (
                    <div className="space-y-2">
                      {customerStats.recent.map((order) => (
                        <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3">
                          <div className="min-w-0">
                            <p className="truncate font-medium">{order.itemName}</p>
                            <p className="text-xs text-muted-foreground">
                              {money(order.price)} · {formatDate(order.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold">{money(order.price)}</span>
                            <StatusBadge status={order.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {role === "vendor" && (
        <>
          {!vendorOrders || !vendorItems ? (
            <Spinner />
          ) : (
            <>
              {!premium && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 to-orange-500/5 p-5">
                  <div>
                    <p className="font-semibold">Unlock unlimited listings with Premium</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      The free plan allows 3 active items. Premium is a one-time payment.
                    </p>
                  </div>
                  <Link
                    href="/dashboard/premium"
                    className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                  >
                    Upgrade now
                  </Link>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Menu items" value={vendorItems.length} icon={<Store className="size-5" />} hint={`${vendorApprovedItems} live · ${vendorPendingItems} pending`} />
                <StatCard label="Incoming orders" value={vendorOrders.total} icon={<ShoppingBag className="size-5" />} hint={`${vendorOrders.pending} pending`} />
                <StatCard label="Accepted" value={vendorOrders.accepted} icon={<CheckCircle2 className="size-5" />} hint={`${vendorOrders.rejected} rejected`} />
                <StatCard label="Revenue booked" value={money(vendorOrders.revenue)} icon={<CircleDollarSign className="size-5" />} hint="Accepted orders" />
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <BarChart
                  title="Order status breakdown"
                  rows={[
                    { label: "Pending", value: vendorOrders.pending },
                    { label: "Accepted", value: vendorOrders.accepted },
                    { label: "Rejected", value: vendorOrders.rejected },
                    { label: "Cancelled", value: vendorOrders.cancelled },
                  ]}
                />

                <div className="card-surface p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold">Latest orders</h2>
                    <Link href="/dashboard/incoming-orders" className="text-sm font-semibold text-primary hover:underline">
                      Open queue
                    </Link>
                  </div>
                  {vendorOrders.recent.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                      No incoming orders yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {vendorOrders.recent.map((order) => (
                        <div key={order.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                          <div className="min-w-0">
                            <p className="truncate font-medium">{order.itemName}</p>
                            <p className="text-xs text-muted-foreground">{order.customerName}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold">{money(order.price)}</p>
                            <StatusBadge status={order.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="card-surface p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-semibold">Your menu</h2>
                  <Link href="/dashboard/menu-items" className="text-sm font-semibold text-primary hover:underline">
                    Manage items
                  </Link>
                </div>
                {vendorItems.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                    Add your first menu item to get started.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {vendorItems.slice(0, 5).map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{item.itemName}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.category} · {money(item.price)}
                          </p>
                        </div>
                        <StatusBadge status={item.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}

      {role === "admin" && (
        <>
          {!adminStats ? (
            <Spinner />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Registered users" value={adminStats.users.total} icon={<Users className="size-5" />} hint={`${adminStats.users.vendors} vendors · ${adminStats.users.customers} customers`} />
                <StatCard label="Premium vendors" value={adminStats.premiumVendors} icon={<BadgeCheck className="size-5" />} hint={`${adminStats.transactions.count} paid transactions`} />
                <StatCard label="Menu items" value={adminStats.items.total} icon={<PackageSearch className="size-5" />} hint={`${adminStats.items.pending} awaiting approval`} />
                <StatCard label="Orders" value={adminStats.orders.total} icon={<ShoppingBag className="size-5" />} hint={`${adminStats.orders.pending} pending · ${adminStats.orders.accepted} accepted`} />
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <BarChart
                  title="Orders in the last 7 days"
                  rows={adminStats.charts.ordersByDay.map((row) => ({
                    label: row.date.slice(5),
                    value: row.count,
                  }))}
                />
                <BarChart
                  title="Menu items by category"
                  rows={adminStats.charts.itemsByCategory.map((row) => ({
                    label: row.category,
                    value: row.count,
                  }))}
                />
              </div>

              <div className="grid gap-5 xl:grid-cols-3">
                {[
                  {
                    title: "Menu approvals",
                    value: adminStats.items.pending,
                    href: "/dashboard/approvals",
                    label: "Review pending items",
                    icon: Clock3,
                  },
                  {
                    title: "All orders",
                    value: adminStats.orders.total,
                    href: "/dashboard/all-orders",
                    label: "Inspect marketplace orders",
                    icon: CalendarClock,
                  },
                  {
                    title: "Transactions",
                    value: money(adminStats.transactions.revenue),
                    href: "/dashboard/transactions",
                    label: "Read-only payment records",
                    icon: CircleDollarSign,
                  },
                ].map((card) => (
                  <Link key={card.title} href={card.href} className="card-surface group p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <card.icon className="size-5" aria-hidden="true" />
                    </span>
                    <p className="mt-4 text-2xl font-bold">{card.value}</p>
                    <p className="font-semibold">{card.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground group-hover:text-primary">{card.label} →</p>
                  </Link>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
