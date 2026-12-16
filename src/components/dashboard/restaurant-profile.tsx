"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, Save, Store } from "lucide-react";
import { api, uploadImage } from "@/lib/pizzahub";
import { SectionHeader, Spinner } from "./ui";

type RestaurantProfileData = {
  restaurantName: string;
  description: string;
  address: string;
  phone: string;
  image: string;
};

export default function RestaurantProfile() {
  const [form, setForm] = useState<RestaurantProfileData>({
    restaurantName: "",
    description: "",
    address: "",
    phone: "",
    image: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ data: RestaurantProfileData }>("/api/vendor/profile");
      setForm({
        restaurantName: result.data?.restaurantName || "",
        description: result.data?.description || "",
        address: result.data?.address || "",
        phone: result.data?.phone || "",
        image: result.data?.image || "",
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load restaurant profile.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const update = (key: keyof RestaurantProfileData, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const onFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      update("image", url);
      toast.success("Image uploaded. Save to apply it to your restaurant.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.restaurantName.trim().length < 2) {
      toast.error("Restaurant name is required.");
      return;
    }
    setSaving(true);
    try {
      const result = await api<{ data: RestaurantProfileData }>("/api/vendor/profile", {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      setForm((current) => ({ ...current, ...result.data }));
      toast.success("Restaurant profile saved.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save restaurant profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading restaurant profile…" />;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Restaurant Profile"
        description="Create and manage how your restaurant appears to customers across PizzaHub."
      />

      <form onSubmit={save} className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="card-surface h-fit p-6 text-center">
          <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-2xl border border-border bg-muted">
            {form.image ? (
              <Image src={form.image} alt="" fill unoptimized className="object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center text-muted-foreground">
                <Store className="size-10" aria-hidden="true" />
              </span>
            )}
            {uploading && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
                <Loader2 className="size-5 animate-spin" />
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-accent disabled:opacity-60"
          >
            <ImagePlus className="size-4" aria-hidden="true" />
            {uploading ? "Uploading…" : "Upload restaurant image"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={onFile}
            className="hidden"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Shown on your public profile and listing context.
          </p>
        </div>

        <div className="card-surface space-y-4 p-6">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Restaurant name</span>
            <input
              value={form.restaurantName}
              onChange={(event) => update("restaurantName", event.target.value)}
              maxLength={90}
              placeholder="e.g. Slice Test Kitchen"
              required
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium">About the restaurant</span>
            <textarea
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              rows={4}
              maxLength={1200}
              placeholder="Tell customers what makes your pizzas special."
              className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Phone</span>
              <input
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                maxLength={40}
                placeholder="+1 555 010 2030"
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Restaurant address</span>
              <input
                value={form.address}
                onChange={(event) => update("address", event.target.value)}
                maxLength={300}
                placeholder="Street, city"
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
          </div>

          <p className="text-xs text-muted-foreground">
            Saving a new restaurant name also updates the vendor name shown on your
            existing pizza listings.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            Save restaurant profile
          </button>
        </div>
      </form>
    </div>
  );
}
