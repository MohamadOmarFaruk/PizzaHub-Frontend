"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, Save, Store } from "lucide-react";
import { api, uploadImage } from "@/lib/pizzahub";
import { SectionHeader, Spinner } from "./ui";

type BusinessProfile = {
  businessName: string;
  businessDescription: string;
  businessAddress: string;
  businessPhone: string;
  businessImage: string;
};

const EMPTY: BusinessProfile = {
  businessName: "",
  businessDescription: "",
  businessAddress: "",
  businessPhone: "",
  businessImage: "",
};

export default function RestaurantProfile() {
  const [form, setForm] = useState<BusinessProfile>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ user: Partial<BusinessProfile> }>("/api/me");
      setForm({
        businessName: result.user.businessName || "",
        businessDescription: result.user.businessDescription || "",
        businessAddress: result.user.businessAddress || "",
        businessPhone: result.user.businessPhone || "",
        businessImage: result.user.businessImage || "",
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load business details.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const update = (key: keyof BusinessProfile, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const onFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      update("businessImage", url);
      toast.success("Image uploaded. Save to apply it to your business.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.businessName.trim().length < 2) {
      toast.error("Business name is required.");
      return;
    }
    setSaving(true);
    try {
      await api("/api/me", {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      toast.success("Business profile saved.");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save business details.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading business profile…" />;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Business Profile"
        description="How your kitchen appears to customers on item details and listings."
      />

      <form onSubmit={save} className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="card-surface h-fit p-6 text-center">
          <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-2xl border border-border bg-muted">
            {form.businessImage ? (
              <Image src={form.businessImage} alt="" fill unoptimized className="object-cover" />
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
            {uploading ? "Uploading…" : "Upload business image"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={onFile}
            className="hidden"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Shown on the private item page next to your business name.
          </p>
        </div>

        <div className="card-surface space-y-4 p-6">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Business name</span>
            <input
              value={form.businessName}
              onChange={(event) => update("businessName", event.target.value)}
              maxLength={80}
              placeholder="e.g. Slice Test Kitchen"
              required
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium">About the business</span>
            <textarea
              value={form.businessDescription}
              onChange={(event) => update("businessDescription", event.target.value)}
              rows={4}
              maxLength={600}
              placeholder="Tell customers what makes your kitchen special."
              className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Phone</span>
              <input
                value={form.businessPhone}
                onChange={(event) => update("businessPhone", event.target.value)}
                maxLength={40}
                placeholder="+92 300 1234567"
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Business address</span>
              <input
                value={form.businessAddress}
                onChange={(event) => update("businessAddress", event.target.value)}
                maxLength={160}
                placeholder="Street, area, city"
                className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
          </div>

          <p className="text-xs text-muted-foreground">
            Saving a new business name also updates the vendor name shown on your
            existing menu items.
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
            Save business profile
          </button>
        </div>
      </form>
    </div>
  );
}
