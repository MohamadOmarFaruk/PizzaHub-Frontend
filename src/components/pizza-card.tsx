import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { money } from "@/lib/format";
import type { Product } from "@/lib/pizzahub";

export default function PizzaCard({ product }: { product: Product }) {
  return (
    <article className="group card-surface overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10">
      <Link
        href={`/pizza/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
          {product.category.replace(" Pizza", "")}
        </span>
      </Link>

      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/pizza/${product.id}`}>
              <h3 className="truncate text-lg font-semibold text-foreground transition group-hover:text-primary">
                {product.name}
              </h3>
            </Link>
            <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                {(product.vendorName || "P").charAt(0).toUpperCase()}
              </span>
              {product.vendorName || "PizzaHub vendor"}
            </p>
          </div>
          <span className="shrink-0 text-xl font-bold text-primary">
            {money(product.price)}
          </span>
        </div>

        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
          {product.description}
        </p>

        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            4.8 · Freshly baked
          </span>
          <Link
            href={`/pizza/${product.id}`}
            className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            Order now
          </Link>
        </div>
      </div>
    </article>
  );
}
