"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Filter, Loader2, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import MenuItemCard from "@/components/menu-item-card";
import { api, CATEGORIES, type MenuItem, type Paged } from "@/lib/pizzahub";

type Filters = {
  search: string;
  category: string;
  location: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  page: number;
};

const DEFAULT_FILTERS: Filters = {
  search: "",
  category: "",
  location: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
  page: 1,
};

export default function BrowseMenuPage() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [pagination, setPagination] = useState<Paged<MenuItem>["pagination"]>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilters((current) => ({
      ...current,
      category: params.get("category") || "",
      location: params.get("location") || "",
      sort: params.get("sort") || "newest",
      search: params.get("search") || "",
      page: 1,
    }));
  }, []);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.search.trim()) params.set("search", filters.search.trim());
    if (filters.category) params.set("category", filters.category);
    if (filters.location.trim()) params.set("location", filters.location.trim());
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    params.set("sort", filters.sort);
    params.set("page", String(filters.page));
    return params.toString();
  }, [filters]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<Paged<MenuItem>>(`/api/menu-items?${queryString}`);
      setItems(result.data || []);
      if (result.pagination) setPagination(result.pagination);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load the menu.",
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [queryString]);

  useEffect(() => {
    void load();
  }, [load]);

  const update = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
      ...(key !== "page" ? { page: 1 } : {}),
    }));
  };

  const activeCount = [
    filters.search,
    filters.category,
    filters.location,
    filters.minPrice,
    filters.maxPrice,
  ].filter(Boolean).length;

  return (
    <main className="container-page py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            The PizzaHub menu
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Browse the menu</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {pagination.total} approved {pagination.total === 1 ? "item" : "items"} from
            verified PizzaHub vendors.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((value) => !value)}
          className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold lg:hidden"
        >
          <Filter className="size-4" aria-hidden="true" />
          Filters {activeCount ? `(${activeCount})` : ""}
        </button>
      </header>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            value={filters.search}
            onChange={(event) => update("search", event.target.value)}
            placeholder="Search menu items by name…"
            className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-10 text-sm outline-none focus:border-primary"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => update("search", "")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <select
          value={filters.sort}
          onChange={(event) => update("sort", event.target.value)}
          className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
          aria-label="Sort menu items"
        >
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => update("category", "")}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
            filters.category === ""
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card hover:bg-accent"
          }`}
        >
          All categories
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => update("category", category)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              filters.category === category
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:bg-accent"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside
          className={`${showFilters ? "block" : "hidden"} h-fit rounded-2xl border border-border bg-card p-5 lg:block`}
        >
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-sm font-semibold">Location</h2>
          </div>
          <input
            value={filters.location}
            onChange={(event) => update("location", event.target.value)}
            placeholder="City or area"
            className="mt-3 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
          />

          <div className="mt-5 flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-sm font-semibold">Price range</h2>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <input
              type="number"
              min={0}
              value={filters.minPrice}
              onChange={(event) => update("minPrice", event.target.value)}
              placeholder="Min"
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            />
            <span className="text-muted-foreground">–</span>
            <input
              type="number"
              min={0}
              value={filters.maxPrice}
              onChange={(event) => update("maxPrice", event.target.value)}
              placeholder="Max"
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            />
          </div>

          <button
            type="button"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="mt-4 w-full rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Reset filters
          </button>

          <div className="mt-6 rounded-xl bg-primary/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Good to know
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Only admin-approved items appear here. Premium vendors are featured
              first, and item details open on a private page for signed-in users.
            </p>
          </div>
        </aside>

        <section>
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="card-surface overflow-hidden"
                  aria-hidden="true"
                >
                  <div className="aspect-[4/3] animate-pulse bg-muted" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-full animate-pulse rounded bg-muted" />
                    <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-10 text-center">
              <p className="font-semibold text-destructive">{error}</p>
              <button
                type="button"
                onClick={() => void load()}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                <Loader2 className="size-4" aria-hidden="true" /> Try again
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <p className="text-lg font-semibold">No items match those filters</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try a different category, location or clear the price range.
              </p>
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <MenuItemCard key={item.id} item={item} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => update("page", pagination.page - 1)}
                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="px-3 text-sm text-muted-foreground">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => update("page", pagination.page + 1)}
                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
