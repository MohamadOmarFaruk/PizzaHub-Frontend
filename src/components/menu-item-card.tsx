import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, MapPin } from "lucide-react";
import { money } from "@/lib/format";
import type { MenuItem } from "@/lib/pizzahub";

export default function MenuItemCard({ item }: { item: MenuItem }) {
  return (
    <article className="group card-surface overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10">
      <Link
        href={`/menu/${item.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted"
      >
        {item.image ? (
          <Image
            src={item.image}
            alt={item.itemName}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-sm text-muted-foreground">
            No image
          </span>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
          {item.category}
        </span>
        {item.vendorPremium && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-950 shadow">
            <BadgeCheck className="size-3.5" aria-hidden="true" />
            Featured
          </span>
        )}
      </Link>

      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/menu/${item.id}`}>
              <h3 className="truncate text-lg font-semibold text-foreground transition group-hover:text-primary">
                {item.itemName}
              </h3>
            </Link>
            <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                {(item.vendorName || "P").charAt(0).toUpperCase()}
              </span>
              {item.vendorName || "PizzaHub vendor"}
            </p>
          </div>
          <span className="shrink-0 text-xl font-bold text-primary">
            {money(item.price)}
          </span>
        </div>

        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
          {item.description}
        </p>

        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="flex min-w-0 items-center gap-1 text-xs font-medium text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate">{item.location || "PizzaHub kitchen"}</span>
          </span>
          <Link
            href={`/menu/${item.id}`}
            className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            View item
          </Link>
        </div>
      </div>
    </article>
  );
}
