import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  ChefHat,
  Flame,
  ShieldCheck,
  Store,
} from "lucide-react";
import OrderForm from "@/components/order-form";
import { API_URL } from "@/lib/api-url";
import { money } from "@/lib/format";
import type { Product } from "@/lib/pizzahub";

export const dynamic = "force-dynamic";

type VendorProfile = {
  restaurantName?: string;
  description?: string;
  address?: string;
  phone?: string;
  image?: string;
};

async function getProduct(id: string): Promise<Product | null> {
  try {
    const response = await fetch(`${API_URL}/api/products/${id}`, {
      cache: "no-store",
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return payload.data || null;
  } catch {
    return null;
  }
}

async function getVendorProfile(vendorId: string): Promise<VendorProfile | null> {
  try {
    const response = await fetch(`${API_URL}/api/vendors/${vendorId}/profile`, {
      cache: "no-store",
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return payload.data || null;
  } catch {
    return null;
  }
}

export default async function PizzaDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  const vendor = await getVendorProfile(product.vendorId);

  return (
    <main className="container-page py-10">
      <Link
        href="/browse-pizza"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to menu
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-border shadow-xl shadow-black/10">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            unoptimized
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            {product.category}
          </span>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-emerald-600 dark:text-emerald-400">
              <BadgeCheck className="size-3.5" aria-hidden="true" /> Admin approved
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-amber-600 dark:text-amber-400">
              <Flame className="size-3.5" aria-hidden="true" /> Freshly baked
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{product.name}</h1>

          <div className="mt-3 flex items-center gap-3">
            <span className="text-3xl font-bold text-primary">
              {money(product.price)}
            </span>
            <span className="text-sm text-muted-foreground">per pizza</span>
          </div>

          <p className="mt-5 leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Store className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Sold by
              </p>
              <p className="truncate font-semibold">
                {vendor?.restaurantName || product.vendorName || "PizzaHub vendor"}
              </p>
              {vendor?.description && (
                <p className="mt-1 text-sm text-muted-foreground">{vendor.description}</p>
              )}
              {(vendor?.address || vendor?.phone) && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {[vendor.address, vendor.phone].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <OrderForm productId={product.id} price={product.price} />
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: ChefHat, label: "Made to order" },
              { icon: ShieldCheck, label: "Verified vendor" },
              { icon: Flame, label: "Hot & fresh" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-xs font-medium"
              >
                <item.icon className="size-4 text-primary" aria-hidden="true" />
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
