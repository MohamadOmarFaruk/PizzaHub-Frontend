"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ImagePlus,
  Loader2,
  LockKeyhole,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  api,
  CATEGORIES,
  FREE_PLAN_ACTIVE_LIMIT,
  money,
  uploadImage,
  type MenuItem,
} from "@/lib/pizzahub";
import {
  EmptyState,
  SectionHeader,
  Spinner,
  StatusBadge,
} from "./ui";

type FormState = {
  itemName: string;
  description: string;
  price: string;
  category: string;
  location: string;
  images: string[];
};

const EMPTY: FormState = {
  itemName: "",
  description: "",
  price: "",
  category: CATEGORIES[0],
  location: "",
  images: [],
};

const MAX_IMAGES = 5;

export default function MenuItemsManager({
  premium,
  startNew = false,
}: {
  premium: boolean;
  startNew?: boolean;
}) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(startNew);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ data: MenuItem[] }>("/api/vendor/menu-items");
      setItems(result.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load menu items.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const activeCount = items.filter(
    (item) => item.status === "pending" || item.status === "approved",
  ).length;
  const atLimit = !premium && activeCount >= FREE_PLAN_ACTIVE_LIMIT;

  const openNew = () => {
    if (atLimit) {
      toast.error(
        `The free plan allows ${FREE_PLAN_ACTIVE_LIMIT} active items. Upgrade to Premium for unlimited listings.`,
      );
      return;
    }
    setEditing(null);
    setForm({ ...EMPTY, location: items[0]?.location || "" });
    setShowForm(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditing(item);
    setForm({
      itemName: item.itemName,
      description: item.description,
      price: String(item.price),
      category: item.category,
      location: item.location || "",
      images: item.images?.length ? item.images : item.image ? [item.image] : [],
    });
    setShowForm(true);
  };

  const onFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    if (form.images.length + files.length > MAX_IMAGES) {
      toast.error(`You can upload up to ${MAX_IMAGES} images per item.`);
      return;
    }
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of files) {
        urls.push(await uploadImage(file));
      }
      setForm((current) => ({ ...current, images: [...current.images, ...urls] }));
      toast.success(urls.length === 1 ? "Image uploaded." : "Images uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url: string) => {
    setForm((current) => ({
      ...current,
      images: current.images.filter((image) => image !== url),
    }));
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.images.length) {
      toast.error("Upload at least one item image.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        itemName: form.itemName.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        location: form.location.trim(),
        images: form.images,
      };

      if (editing) {
        await api(`/api/vendor/menu-items/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Item updated. Changes may need re-approval.");
      } else {
        await api("/api/vendor/menu-items", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Item submitted for admin approval.");
      }

      setShowForm(false);
      setEditing(null);
      setForm(EMPTY);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the item.");
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    const next = item.status === "approved" ? "inactive" : "approved";
    try {
      await api(`/api/vendor/menu-items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      toast.success(next === "approved" ? "Item is available again." : "Item hidden from customers.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the item.");
    }
  };

  const remove = async (item: MenuItem) => {
    if (!window.confirm(`Delete “${item.itemName}”? This cannot be undone.`)) return;
    try {
      await api(`/api/vendor/menu-items/${item.id}`, { method: "DELETE" });
      toast.success("Item deleted.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the item.");
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="My Menu Items"
        description="Manage your menu. New and edited items are reviewed by an admin before going live."
        action={
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            {atLimit ? (
              <LockKeyhole className="size-4" aria-hidden="true" />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
            Add item
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm">
        <div>
          <p className="font-semibold">
            {premium ? "Premium plan — unlimited items" : `Free plan — ${activeCount}/${FREE_PLAN_ACTIVE_LIMIT} active items`}
          </p>
          <p className="text-xs text-muted-foreground">
            Pending and approved items count toward the free plan limit.
          </p>
        </div>
        {!premium && (
          <Link
            href="/dashboard/premium"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
          >
            <LockKeyhole className="size-3.5" aria-hidden="true" /> Upgrade to Premium
          </Link>
        )}
      </div>

      {showForm && (
        <form onSubmit={save} className="card-surface space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{editing ? "Edit item" : "New menu item"}</h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
              }}
              className="rounded-full p-1.5 text-muted-foreground hover:bg-accent"
              aria-label="Close form"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Item name</span>
              <input
                required
                value={form.itemName}
                onChange={(event) => setForm({ ...form, itemName: event.target.value })}
                maxLength={90}
                placeholder="Smoky Pepperoni"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Category</span>
              <select
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Price (USD)</span>
              <input
                required
                type="number"
                min="0.5"
                step="0.01"
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                placeholder="14.90"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Location</span>
              <input
                required
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
                maxLength={120}
                placeholder="Gulberg, Lahore"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                Item images ({form.images.length}/{MAX_IMAGES})
              </span>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading || form.images.length >= MAX_IMAGES}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-accent disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="size-3.5" />
                )}
                Upload images
              </button>
              <input
                ref={fileRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={onFile}
                className="hidden"
              />
            </div>
            {form.images.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {form.images.map((image, index) => (
                  <div
                    key={image}
                    className="relative size-20 overflow-hidden rounded-xl border border-border bg-muted"
                  >
                    <Image src={image} alt="" fill unoptimized sizes="80px" className="object-cover" />
                    {index === 0 && (
                      <span className="absolute inset-x-0 bottom-0 bg-black/60 text-center text-[10px] font-semibold uppercase text-white">
                        Main
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(image)}
                      aria-label="Remove image"
                      className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                JPG, PNG, WEBP or GIF up to 5 MB. The first image is the cover.
              </p>
            )}
          </div>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Description</span>
            <textarea
              required
              minLength={10}
              rows={3}
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              maxLength={1200}
              placeholder="San Marzano tomato, fresh mozzarella, basil…"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-accent"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              {editing ? "Save changes" : "Submit for approval"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <Spinner label="Loading your menu…" />
      ) : items.length === 0 ? (
        <EmptyState
          title="No menu items yet"
          body="Add your first item. It appears on the marketplace after admin approval."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="card-surface overflow-hidden">
              <div className="relative aspect-[4/3] bg-muted">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.itemName}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-xs text-muted-foreground">
                    No image
                  </span>
                )}
                <span className="absolute left-3 top-3">
                  <StatusBadge status={item.status} />
                </span>
                {item.images?.length > 1 && (
                  <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {item.images.length} images
                  </span>
                )}
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.itemName}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.category} · {item.location || "No location"}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-primary">
                    {money(item.price)}
                  </span>
                </div>
                {item.status === "rejected" && (
                  <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    Rejected{item.rejectionReason ? `: ${item.rejectionReason}` : ""}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-semibold hover:bg-accent"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" /> Edit
                  </button>
                  {(item.status === "approved" || item.status === "inactive") && (
                    <button
                      type="button"
                      onClick={() => void toggleAvailability(item)}
                      className="rounded-lg border border-border px-2.5 py-2 text-xs font-semibold hover:bg-accent"
                    >
                      {item.status === "approved" ? "Hide" : "Show"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void remove(item)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                    aria-label={`Delete ${item.itemName}`}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
