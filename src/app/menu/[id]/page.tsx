"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  ChefHat,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import OrderForm from "@/components/order-form";
import { useSession } from "@/lib/auth-client";
import { api, money, type MenuItemDetails } from "@/lib/pizzahub";

export default function MenuItemPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [item, setItem] = useState<MenuItemDetails | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const result = await api<{ data: MenuItemDetails }>(`/api/menu-items/${id}`);
      setItem(result.data);
    } catch (loadError) {
      const message =
        loadError instanceof Error ? loadError.message : "Could not load this item.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(
        `/login?callbackUrl=${encodeURIComponent(`/menu/${id ?? ""}`)}`,
      );
      return;
    }
    if (session?.user) void load();
  }, [isPending, session?.user, router, id, load]);

  if (isPending || (!session?.user && !error) || loading) {
    return (
      <main className="container-page py-20">
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 text-center text-sm text-muted-foreground">
          <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
          <p>
            {!session?.user && !isPending
              ? "Redirecting to login…"
              : "Opening this menu item…"}
          </p>
        </div>
      </main>
    );
  }

  if (error || !item) {
    return (
      <main className="container-page py-20">
        <div className="mx-auto max-w-md rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <UtensilsCrossed className="mx-auto size-8 text-destructive" aria-hidden="true" />
          <p className="mt-3 font-semibold text-destructive">
            {error || "Menu item not found"}
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Item details are private. Sign in with an active account or open the
            menu again.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link
              href="/browse-pizza"
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Back to menu
            </Link>
            <button
              type="button"
              onClick={() => void load()}
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-accent"
            >
              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  const images = item.images?.length ? item.images : item.image ? [item.image] : [];
  const current = images[activeImage] || images[0] || "";
  const vendor = item.vendor;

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
        <div>
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-muted shadow-xl shadow-black/10">
            {current ? (
              <Image
                src={current}
                alt={item.itemName}
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center text-muted-foreground">
                <UtensilsCrossed className="size-10" aria-hidden="true" />
              </span>
            )}
            <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
              {item.category}
            </span>
            {item.vendorPremium && (
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-amber-950 shadow">
                <BadgeCheck className="size-3.5" aria-hidden="true" /> Featured
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show image ${index + 1}`}
                  className={`relative size-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    activeImage === index ? "border-primary" : "border-border opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={image} alt="" fill unoptimized sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="size-3.5" aria-hidden="true" /> Admin approved
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-primary">
              <MapPin className="size-3.5" aria-hidden="true" />
              {item.location || "PizzaHub kitchen"}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{item.itemName}</h1>

          <div className="mt-3 flex items-center gap-3">
            <span className="text-3xl font-bold text-primary">{money(item.price)}</span>
            <span className="text-sm text-muted-foreground">per item</span>
          </div>

          <p className="mt-5 leading-relaxed text-muted-foreground">{item.description}</p>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
            <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-primary">
              {vendor?.image ? (
                <Image src={vendor.image} alt="" fill unoptimized sizes="44px" className="object-cover" />
              ) : (
                <Store className="size-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Sold by
              </p>
              <p className="flex flex-wrap items-center gap-1.5 truncate font-semibold">
                {vendor?.businessName || item.vendorName || "PizzaHub vendor"}
                {vendor?.premium && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                    <BadgeCheck className="size-3" aria-hidden="true" /> Premium
                  </span>
                )}
              </p>
              {vendor?.description && (
                <p className="mt-1 text-sm text-muted-foreground">{vendor.description}</p>
              )}
              {(vendor?.address || vendor?.phone) && (
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  {vendor.address && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3" aria-hidden="true" /> {vendor.address}
                    </span>
                  )}
                  {vendor.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3" aria-hidden="true" /> {vendor.phone}
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <OrderForm itemId={item.id} price={item.price} itemName={item.itemName} />
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: ChefHat, label: "Made to order" },
              { icon: ShieldCheck, label: "Verified vendor" },
              { icon: BadgeCheck, label: "Admin reviewed" },
            ].map((entry) => (
              <div
                key={entry.label}
                className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-xs font-medium"
              >
                <entry.icon className="size-4 text-primary" aria-hidden="true" />
                {entry.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
