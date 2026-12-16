"use client";

import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import PizzaCard from "@/components/pizza-card";
import type { Product } from "@/lib/pizzahub";
import { Reveal, Stagger, StaggerItem } from "./motion";

export default function HomeFeatured({ products }: { products: Product[] }) {
  return (
    <section id="featured" className="relative py-14 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"
      />
      <div className="container-page">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Fresh from the oven
            </p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
              Featured pizzas
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Approved listings from PizzaHub vendors, updated as new pies come
              out of the kitchen.
            </p>
          </div>
          <Link
            href="/browse-pizza"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold transition hover:bg-accent"
          >
            Browse all
          </Link>
        </Reveal>

        {products.length === 0 ? (
          <Reveal className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <UtensilsCrossed className="mx-auto size-8 text-primary" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold">
              The menu is being plated
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              No approved pizzas yet. Vendors can activate Premium and submit
              their first pie for approval.
            </p>
            <Link
              href="/register?role=vendor"
              className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Become a vendor
            </Link>
          </Reveal>
        ) : (
          <Stagger
            step={0.08}
            className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {products.map((product) => (
              <StaggerItem key={product.id} className="h-full">
                <PizzaCard product={product} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
