"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ImagePlus,
  LockKeyhole,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  api,
  CATEGORIES,
  money,
  uploadImage,
  type Product,
} from "@/lib/pizzahub";
import {
  EmptyState,
  SectionHeader,
  Spinner,
  StatusBadge,
} from "./ui";

type FormState = {
  name: string;
  description: string;
  price: string;
  category: string;
  image: string;
};

const EMPTY: FormState = {
  name: "",
  description: "",
  price: "",
  category: CATEGORIES[0],
  image: "",
};

export default function ProductsManager({
  premium,
  startNew = false,
}: {
  premium: boolean;
  startNew?: boolean;
}) {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(startNew);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ data: Product[] }>("/api/vendor/products");
      setItems(result.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setShowForm(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      image: product.image,
    });
    setShowForm(true);
  };

  const onFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setForm((current) => ({ ...current, image: url }));
      toast.success("Pizza image uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!premium) {
      toast.error("Vendor Premium is required to add pizzas.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        category: form.category,
        image: form.image,
      };

      if (editing) {
        await api(`/api/vendor/products/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Pizza updated. Changes may require re-approval.");
      } else {
        await api("/api/vendor/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Pizza submitted for approval.");
      }

      setShowForm(false);
      setEditing(null);
      setForm(EMPTY);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save pizza.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (product: Product) => {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    try {
      await api(`/api/vendor/products/${product.id}`, { method: "DELETE" });
      toast.success("Pizza deleted.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete pizza.");
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="My Products"
        description="Manage your pizza list. New and edited pizzas are reviewed by an admin."
        action={
          premium ? (
            <button
              type="button"
              onClick={openNew}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <Plus className="size-4" aria-hidden="true" /> Add pizza
            </button>
          ) : (
            <Link
              href="/dashboard/premium"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <LockKeyhole className="size-4" aria-hidden="true" /> Unlock Premium
            </Link>
          )
        }
      />

      {!premium && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
          <p className="font-semibold text-amber-700 dark:text-amber-400">
            Premium required to create pizzas
          </p>
          <p className="mt-1 text-muted-foreground">
            You can browse your dashboard now. Activate the one-time Vendor
            Premium to start listing pizzas.
          </p>
        </div>
      )}

      {showForm && (
        <form onSubmit={save} className="card-surface space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{editing ? "Edit pizza" : "New pizza"}</h2>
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
              <span className="text-sm font-medium">Pizza name</span>
              <input
                required
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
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
            <div className="space-y-1.5">
              <span className="text-sm font-medium">Pizza image</span>
              <div className="flex items-center gap-2">
                <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                  {form.image && (
                    <Image src={form.image} alt="" fill unoptimized className="object-cover" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-accent disabled:opacity-60"
                >
                  {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />}
                  Upload
                </button>
                <input
                  type="url"
                  required
                  value={form.image}
                  onChange={(event) => setForm({ ...form, image: event.target.value })}
                  placeholder="https://…"
                  className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-xs outline-none focus:border-primary"
                />
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={onFile}
                  className="hidden"
                />
              </div>
            </div>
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
        <Spinner label="Loading your pizzas…" />
      ) : items.length === 0 ? (
        <EmptyState
          title="No pizzas yet"
          body={
            premium
              ? "Add your first pizza. It will appear on the marketplace after admin approval."
              : "Activate Premium to start building your menu."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((product) => (
            <div key={product.id} className="card-surface overflow-hidden">
              <div className="relative aspect-[4/3] bg-muted">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <span className="absolute left-3 top-3">
                  <StatusBadge status={product.status} />
                </span>
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                  </div>
                  <span className="text-sm font-bold text-primary">
                    {money(product.price)}
                  </span>
                </div>
                {product.status === "rejected" && (
                  <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    Rejected{product.rejectionReason ? `: ${product.rejectionReason}` : ""}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(product)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-xs font-semibold hover:bg-accent"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(product)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                    aria-label={`Delete ${product.name}`}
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
