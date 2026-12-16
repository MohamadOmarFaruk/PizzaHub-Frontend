"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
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
import { api, formatDate, money, type Order, type Product } from "@/lib/pizzahub";
import { EmptyState, SectionHeader, Spinner, StatCard, StatusBadge } from "./ui";

type UserStats = {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
  completed: number;
  recent: Order[];
};

type VendorStats = {
  premium: boolean;
  totalProducts: number;
  approved: number;
  pendingProducts: number;
  rejected: number;
  totalOrders: number;
  pendingOrders: number;
  acceptedOrders: number;
  rejectedOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  revenue: number;
  recentOrders: Order[];
  recentProducts: Pick<Product, "id" | "name" | "image" | "price" | "status">[];
};

type AdminStats = {
  registered: number;
  vendors: number;
  customers: number;
  premiumVendors: number;
  totalProducts: number;
  pendingProducts: number;
  approvedProducts: number;
  totalOrders: number;
  pendingOrders: number;
  rejectedOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  paymentCount: number;
};

export default function Overview({
  role,
  name,
  premium,
}: {
  role: string;
  name: string;
  premium: boolean;
}) {
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [vendorStats, setVendorStats] = useState<VendorStats | null>(null);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const path =
      role === "admin"
        ? "/api/admin/stats"
        : role === "vendor"
          ? "/api/stats/vendor"
          : "/api/stats/user";

    api<{ data: unknown }>(path)
      .then((result) => {
        if (!active) return;
        if (role === "admin") setAdminStats(result.data as AdminStats);
        else if (role === "vendor") setVendorStats(result.data as VendorStats);
        else setUserStats(result.data as UserStats);
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error ? loadError.message : "Could not load stats.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [role]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`Welcome back, ${name.split(" ")[0] || "friend"}`}
        description={
          role === "admin"
            ? "Marketplace health at a glance."
            : role === "vendor"
              ? "Your kitchen, orders and payouts in one place."
              : "Your pizza orders and account overview."
        }
      />

      {error && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {role === "user" && (
        <>
          {!userStats ? (
            <Spinner />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total orders" value={userStats.total} icon={<ShoppingBag className="size-5" />} />
                <StatCard label="Pending" value={userStats.pending} icon={<Clock3 className="size-5" />} hint="Awaiting vendor" />
                <StatCard label="Accepted" value={userStats.accepted} icon={<CheckCircle2 className="size-5" />} hint="In the kitchen" />
                <StatCard label="Cancelled" value={userStats.cancelled} icon={<XCircle className="size-5" />} hint={`${userStats.rejected || 0} rejected by vendor`} />
              </div>

              <div className="card-surface p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-semibold">Recent orders</h2>
                  <Link href="/dashboard/orders" className="text-sm font-semibold text-primary hover:underline">
                    View all
                  </Link>
                </div>
                {userStats.recent.length === 0 ? (
                  <EmptyState
                    title="No orders yet"
                    body="Browse the menu and place your first pizza order."
                    action={
                      <Link href="/browse-pizza" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                        Browse pizza
                      </Link>
                    }
                  />
                ) : (
                  <div className="space-y-2">
                    {userStats.recent.map((order) => (
                      <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{order.productName}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.quantity} × {money(order.price)} · {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold">{money(order.total)}</span>
                          <StatusBadge status={order.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}

      {role === "vendor" && (
        <>
          {!vendorStats ? (
            <Spinner />
          ) : (
            <>
              {!premium && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 to-orange-500/5 p-5">
                  <div>
                    <p className="font-semibold">Unlock pizza creation with Premium</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      One-time payment, lifetime access to unlimited listings.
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
                <StatCard label="Total products" value={vendorStats.totalProducts} icon={<Store className="size-5" />} hint={`${vendorStats.approved} approved`} />
                <StatCard label="Pending approval" value={vendorStats.pendingProducts} icon={<Clock3 className="size-5" />} />
                <StatCard label="Incoming orders" value={vendorStats.totalOrders} icon={<ShoppingBag className="size-5" />} hint={`${vendorStats.pendingOrders} pending · ${vendorStats.rejectedOrders || 0} rejected`} />
                <StatCard label="Revenue booked" value={money(vendorStats.revenue)} icon={<CircleDollarSign className="size-5" />} hint="Accepted + completed" />
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <div className="card-surface p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold">Latest orders</h2>
                    <Link href="/dashboard/incoming-orders" className="text-sm font-semibold text-primary hover:underline">
                      Open queue
                    </Link>
                  </div>
                  {vendorStats.recentOrders.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                      No incoming orders yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {vendorStats.recentOrders.map((order) => (
                        <div key={order.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                          <div className="min-w-0">
                            <p className="truncate font-medium">{order.productName}</p>
                            <p className="text-xs text-muted-foreground">
                              {order.customerName} · {order.quantity} pcs
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold">{money(order.total)}</p>
                            <StatusBadge status={order.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="card-surface p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold">Your pizzas</h2>
                    <Link href="/dashboard/products" className="text-sm font-semibold text-primary hover:underline">
                      Manage
                    </Link>
                  </div>
                  {vendorStats.recentProducts.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                      Add your first pizza to get started.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {vendorStats.recentProducts.map((product) => (
                        <div key={product.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                          <div className="min-w-0">
                            <p className="truncate font-medium">{product.name}</p>
                            <p className="text-xs text-muted-foreground">{money(product.price)}</p>
                          </div>
                          <StatusBadge status={product.status} />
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

      {role === "admin" && (
        <>
          {!adminStats ? (
            <Spinner />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Registered users" value={adminStats.registered} icon={<Users className="size-5" />} hint={`${adminStats.vendors} vendors · ${adminStats.customers} customers`} />
                <StatCard label="Premium vendors" value={adminStats.premiumVendors} icon={<BadgeCheck className="size-5" />} hint={`${adminStats.paymentCount} paid transactions`} />
                <StatCard label="Pizza products" value={adminStats.totalProducts} icon={<PackageSearch className="size-5" />} hint={`${adminStats.pendingProducts} awaiting approval`} />
                <StatCard label="Orders" value={adminStats.totalOrders} icon={<ShoppingBag className="size-5" />} hint={`${adminStats.pendingOrders} pending · ${adminStats.completedOrders} completed`} />
              </div>

              <div className="grid gap-5 xl:grid-cols-3">
                {[
                  {
                    title: "Product approvals",
                    value: adminStats.pendingProducts,
                    href: "/dashboard/approvals",
                    label: "Review pending pizzas",
                    icon: Clock3,
                  },
                  {
                    title: "All orders",
                    value: adminStats.totalOrders,
                    href: "/dashboard/all-orders",
                    label: "Inspect marketplace orders",
                    icon: CalendarClock,
                  },
                  {
                    title: "Platform transactions",
                    value: adminStats.paymentCount,
                    href: "/dashboard/payments",
                    label: "Premium + order payments",
                    icon: CircleDollarSign,
                  },
                ].map((item) => (
                  <Link key={item.title} href={item.href} className="card-surface group p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <item.icon className="size-5" aria-hidden="true" />
                    </span>
                    <p className="mt-4 text-2xl font-bold">{item.value}</p>
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground group-hover:text-primary">{item.label} →</p>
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
