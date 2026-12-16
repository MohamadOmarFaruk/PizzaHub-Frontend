"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, Save, ShieldCheck, UserRound } from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { uploadImage } from "@/lib/pizzahub";
import { SectionHeader, StatusBadge } from "./ui";

export default function ProfileSettings({ role }: { role: string }) {
  const { data: session } = useSession();
  const user = session?.user as
    | { name?: string; email?: string; image?: string | null; premium?: boolean }
    | undefined;

  const [name, setName] = useState(user?.name || "");
  const [image, setImage] = useState(user?.image || "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImage(url);
      const { error } = await authClient.updateUser({ image: url });
      if (error) throw new Error(error.message || "Could not save the image.");
      toast.success("Profile photo updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }
    setSaving(true);
    try {
      const { error } = await authClient.updateUser({ name: name.trim() });
      if (error) throw new Error(error.message || "Could not save your profile.");
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Profile Settings"
        description="Update how you appear across PizzaHub."
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="card-surface h-fit p-6 text-center">
          <div className="relative mx-auto size-24 overflow-hidden rounded-full border border-border bg-muted">
            {image ? (
              <Image src={image} alt="" fill unoptimized className="object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center text-muted-foreground">
                <UserRound className="size-9" aria-hidden="true" />
              </span>
            )}
            {uploading && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
                <Loader2 className="size-5 animate-spin" />
              </span>
            )}
          </div>
          <p className="mt-4 font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          <div className="mt-3 flex justify-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase text-primary">
              {role}
            </span>
            {role === "vendor" && <StatusBadge status={user?.premium ? "approved" : "pending"} />}
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-accent disabled:opacity-60"
          >
            <ImagePlus className="size-4" aria-hidden="true" />
            {uploading ? "Uploading…" : "Change photo"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={onFile}
            className="hidden"
          />
        </div>

        <form onSubmit={save} className="card-surface space-y-4 p-6">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Full name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Email address</span>
            <input
              value={user?.email || ""}
              disabled
              className="h-11 w-full rounded-xl border border-border bg-muted px-3 text-sm text-muted-foreground"
            />
            <span className="text-xs text-muted-foreground">
              Email is managed by Better Auth and cannot be edited here.
            </span>
          </label>

          {role === "vendor" && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-4">
              <div>
                <p className="text-sm font-semibold">Vendor Premium</p>
                <p className="text-xs text-muted-foreground">
                  {user?.premium
                    ? "Active lifetime access."
                    : "Activate to create pizza listings."}
                </p>
              </div>
              {user?.premium ? (
                <ShieldCheck className="size-5 text-emerald-500" aria-hidden="true" />
              ) : (
                <Link
                  href="/dashboard/premium"
                  className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                >
                  Upgrade
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" aria-hidden="true" />}
            Save changes
          </button>
        </form>
      </div>
    </div>
  );
}
