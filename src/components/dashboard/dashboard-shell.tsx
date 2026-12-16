"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { api } from "@/lib/pizzahub";
import ThemeToggle from "@/components/theme-toggle";
import Overview from "./overview";
import MenuItemsManager from "./menu-items";
import { CustomerOrders, VendorOrders } from "./orders";
import PremiumStatus from "./premium";
import ProfileSettings from "./profile";
import RestaurantProfile from "./restaurant-profile";
import {
  AdminMenuItems,
  AdminOrders,
  AdminSettings,
  AdminTransactions,
  AdminUsers,
} from "./admin";

const NAV = {
  customer: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/orders", icon: ShoppingBag },
    { label: "Profile Settings", href: "/dashboard/profile", icon: UserRound },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Business Profile", href: "/dashboard/restaurant", icon: Store },
    { label: "My Menu Items", href: "/dashboard/menu-items", icon: Package },
    { label: "Add Item", href: "/dashboard/menu-items/new", icon: PlusCircle },
    { label: "Incoming Orders", href: "/dashboard/incoming-orders", icon: ListOrdered },
    { label: "Premium Status", href: "/dashboard/premium", icon: BadgeCheck },
    { label: "Profile Settings", href: "/dashboard/profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "All Users", href: "/dashboard/users", icon: Users },
    { label: "All Vendors", href: "/dashboard/vendors", icon: Store },
    { label: "All Customers", href: "/dashboard/customers", icon: UserRound },
    { label: "Menu Approvals", href: "/dashboard/approvals", icon: ClipboardCheck },
    { label: "All Menu Items", href: "/dashboard/all-menu-items", icon: Package },
    { label: "All Orders", href: "/dashboard/all-orders", icon: ShoppingBag },
    { label: "Transactions", href: "/dashboard/transactions", icon: CircleDollarSign },
    { label: "Settings", href: "/dashboard/settings", icon: ShieldCheck },
  ],
} as const;

const ADMIN_SECTIONS = new Set([
  "users",
  "vendors",
  "customers",
  "approvals",
  "all-menu-items",
  "all-orders",
  "transactions",
  "settings",
]);
const VENDOR_SECTIONS = new Set([
  "restaurant",
  "menu-items",
  "menu-items/new",
  "incoming-orders",
  "premium",
]);

const TITLES: Record<string, string> = {
  overview: "Dashboard",
  orders: "My Orders",
  profile: "Profile Settings",
  restaurant: "Business Profile",
  "menu-items": "My Menu Items",
  "menu-items/new": "Add Menu Item",
  "incoming-orders": "Incoming Orders",
  premium: "Premium Status",
  users: "All Users",
  vendors: "All Vendors",
  customers: "All Customers",
  approvals: "Menu Approvals",
  "all-menu-items": "All Menu Items",
  "all-orders": "All Orders",
  transactions: "Platform Transactions",
  settings: "Settings",
};

export default function DashboardShell() {
  const router = useRouter();
  const pathname = usePathname();
  const rawParams = useParams();
  const rawSection = rawParams?.section;
  const { data: session, isPending, refetch } = useSession();
  const [me, setMe] = useState<{ role: string; premium: boolean } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loadingMe, setLoadingMe] = useState(true);

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
      }
    | undefined;
  const role = (me?.role || user?.role || "customer") as "customer" | "vendor" | "admin";
  const section = Array.isArray(rawSection)
    ? rawSection.join("/")
    : rawSection || "overview";

  const refreshMe = useCallback(async () => {
    try {
      const result = await api<{ user: { role: string; premium: boolean } }>("/api/me");
      setMe({ role: result.user.role, premium: true === result.user.premium });
      await refetch();
    } catch {
      setMe(null);
    } finally {
      setLoadingMe(false);
    }
  }, [refetch]);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, session?.user, router, pathname]);

  useEffect(() => {
    if (session?.user) void refreshMe();
  }, [session?.user, refreshMe]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const nav = useMemo(() => NAV[role] || NAV.customer, [role]);

  if (isPending || loadingMe) {
    return (
      <main className="container-page py-16">
        <div className="mx-auto max-w-5xl animate-pulse space-y-4">
          <div className="h-8 w-56 rounded bg-muted" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-28 rounded-2xl bg-muted" />
            ))}
          </div>
          <div className="h-72 rounded-2xl bg-muted" />
        </div>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="container-page py-20 text-center">
        <p className="text-sm text-muted-foreground">Redirecting to login…</p>
      </main>
    );
  }

  const forbidden =
    (ADMIN_SECTIONS.has(section) && role !== "admin") ||
    (VENDOR_SECTIONS.has(section) && role !== "vendor");

  const renderSection = () => {
    if (forbidden) {
      return (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-10 text-center">
          <p className="font-semibold text-destructive">Access restricted</p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Your role does not have access to this area.
          </p>
          <Link
            href="/dashboard"
            className="mt-4 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Back to overview
          </Link>
        </div>
      );
    }

    switch (section) {
      case "overview":
        return <Overview role={role} name={user?.name || "there"} premium={Boolean(me?.premium)} />;
      case "orders":
        return <CustomerOrders />;
      case "profile":
        return <ProfileSettings role={role} />;
      case "restaurant":
        return <RestaurantProfile />;
      case "menu-items":
        return <MenuItemsManager premium={Boolean(me?.premium)} />;
      case "menu-items/new":
        return <MenuItemsManager premium={Boolean(me?.premium)} startNew />;
      case "incoming-orders":
        return <VendorOrders />;
      case "premium":
        return <PremiumStatus premium={Boolean(me?.premium)} />;
      case "users":
        return <AdminUsers mode="users" />;
      case "vendors":
        return <AdminUsers mode="vendors" />;
      case "customers":
        return <AdminUsers mode="customers" />;
      case "approvals":
        return <AdminMenuItems approvalsOnly />;
      case "all-menu-items":
        return <AdminMenuItems />;
      case "all-orders":
        return <AdminOrders />;
      case "transactions":
        return <AdminTransactions />;
      case "settings":
        return <AdminSettings />;
      default:
        return <Overview role={role} name={user?.name || "there"} premium={Boolean(me?.premium)} />;
    }
  };

  const logout = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="container-page py-6 lg:py-8">
      <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-6">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="card-surface p-4">
              <div className="flex items-center gap-3">
                <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-primary/10">
                  {user?.image ? (
                    <Image src={user.image} alt="" fill unoptimized className="object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center font-bold text-primary">
                      {(user?.name || user?.email || "P").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{user?.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary">
                  {role}
                </span>
                {role === "vendor" && me?.premium && <BadgeCheck className="size-4 text-emerald-500" />}
              </div>
            </div>

            <nav className="card-surface space-y-1 p-3">
              {nav.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <item.icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="flex-1">{item.label}</span>
                    {active && <ChevronRight className="size-3.5" aria-hidden="true" />}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => void logout()}
                className="mt-2 flex w-full items-center gap-2.5 rounded-xl border-t border-border px-3 pb-2 pt-3 text-left text-sm font-medium text-destructive transition hover:bg-destructive/10"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Log out
              </button>
            </nav>
          </div>
        </aside>

        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-border lg:hidden"
                aria-label="Open dashboard menu"
              >
                <Menu className="size-4" />
              </button>
              <p className="text-sm font-semibold text-muted-foreground">
                PizzaHub <span className="text-primary">/</span>{" "}
                {TITLES[section] || "Dashboard"}
              </p>
            </div>
            <ThemeToggle />
          </div>

          {renderSection()}
        </div>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-[280px] overflow-y-auto bg-card p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="font-bold">
                Pizza<span className="text-primary">Hub</span>
              </p>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close"
                className="rounded-full p-1.5 hover:bg-accent"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-border p-3">
              <div className="relative size-10 overflow-hidden rounded-full bg-primary/10">
                {user?.image ? (
                  <Image src={user.image} alt="" fill unoptimized className="object-cover" />
                ) : (
                  <span className="flex size-full items-center justify-center font-bold text-primary">
                    {(user?.name || "P").charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <nav className="mt-4 space-y-1">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium ${
                    pathname === item.href
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent"
                  }`}
                >
                  <item.icon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => void logout()}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
              >
                <LogOut className="size-4" aria-hidden="true" /> Log out
              </button>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
