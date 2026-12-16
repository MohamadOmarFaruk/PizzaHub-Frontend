import Link from "next/link";
import { AtSign, Globe, Pizza } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-card">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-red-700 text-white">
              <Pizza className="size-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold">
              Pizza<span className="text-primary">Hub</span>
            </span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Hand-tossed pizza from local kitchens, delivered hot. Supporting
            independent pizzerias since 2026.
          </p>
          <div className="flex gap-2 text-muted-foreground">
            <span className="rounded-full border border-border p-2">
              <AtSign className="size-4" aria-hidden="true" />
            </span>
            <span className="rounded-full border border-border p-2">
              <Globe className="size-4" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Marketplace
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/browse-pizza" className="hover:text-primary">
                Browse the menu
              </Link>
            </li>
            <li>
              <Link href="/#categories" className="hover:text-primary">
                Categories
              </Link>
            </li>
            <li>
              <Link href="/#featured" className="hover:text-primary">
                Featured kitchens
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-primary">
                My orders
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            For vendors
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/register?role=vendor" className="hover:text-primary">
                Become a vendor
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/premium"
                className="hover:text-primary"
              >
                Vendor Premium
              </Link>
            </li>
            <li>
              <Link href="/dashboard/menu-items" className="hover:text-primary">
                Manage pizzas
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/incoming-orders"
                className="hover:text-primary"
              >
                Incoming orders
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Company
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/#how-it-works" className="hover:text-primary">
                How PizzaHub works
              </Link>
            </li>
            <li>
              <Link href="/#why" className="hover:text-primary">
                Why PizzaHub
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-primary">
                Log in
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-primary">
                Create account
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© 2026 PizzaHub. All rights reserved.</p>
          <p>Baked with care · Demo marketplace, no real delivery charges.</p>
        </div>
      </div>
    </footer>
  );
}
