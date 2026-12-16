"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  LockKeyhole,
  Mail,
  Pizza,
  Store,
  Trash2,
  UserRound,
} from "lucide-react";
import { signUp } from "@/lib/auth-client";
import { uploadImage } from "@/lib/pizzahub";

type Role = "customer" | "vendor";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const initialRole: Role = params.get("role") === "vendor" ? "vendor" : "customer";

  const [role, setRole] = useState<Role>(initialRole);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const pickImage = () => fileRef.current?.click();

  const onFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
      toast.error("Choose a JPG, PNG, WEBP or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImageUrl(url);
      toast.success("Profile photo uploaded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed.",
      );
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      toast.error(
        "Password must be at least 6 characters with an uppercase and a lowercase letter.",
      );
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name,
        email,
        password,
        role,
        ...(imageUrl ? { image: imageUrl } : {}),
        callbackURL: "/login",
      } as unknown as Parameters<typeof signUp.email>[0];

      const { error } = await signUp.email(payload);
      if (error) {
        toast.error(error.message || "Could not create your account.");
        return;
      }

      toast.success("Account created. Please log in.");
      router.push("/login?callbackUrl=%2Fdashboard");
    } catch {
      toast.error("Could not create your account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-[80vh] items-center justify-center px-4 py-14">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_50%_0%,rgba(239,68,68,0.15),transparent)]" />
      <div className="relative w-full max-w-lg">
        <div className="mb-7 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-red-700 text-white shadow-lg shadow-red-600/25">
            <Pizza className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-3xl font-bold">Join PizzaHub</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Create a customer account or open your own pizza kitchen.
          </p>
        </div>

        <div className="card-surface p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { value: "customer", label: "Customer", icon: UserRound, hint: "Order food" },
                { value: "vendor", label: "Vendor", icon: Store, hint: "Sell pizza" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setRole(option.value)}
                className={`flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition ${
                  role === option.value
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:bg-accent"
                }`}
              >
                <option.icon className="size-5 text-primary" aria-hidden="true" />
                <span className="text-sm font-semibold">{option.label}</span>
                <span className="text-[11px] text-muted-foreground">
                  {option.hint}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt="Profile preview"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-muted-foreground">
                    {uploading ? (
                      <Loader2 className="size-5 animate-spin" />
                    ) : (
                      <UserRound className="size-6" aria-hidden="true" />
                    )}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={pickImage}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-accent disabled:opacity-60"
                >
                  <ImagePlus className="size-3.5" aria-hidden="true" />
                  {imageUrl ? "Change photo" : "Upload photo"}
                </button>
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Remove
                  </button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={onFile}
                className="hidden"
              />
            </div>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Full name</span>
              <span className="relative block">
                <UserRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Jane Doe"
                  className="h-11 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
                />
              </span>
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Email address</span>
              <span className="relative block">
                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
                />
              </span>
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Password</span>
              <span className="relative block">
                <LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  className="h-11 w-full rounded-xl border border-border bg-background pl-9 pr-11 text-sm outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading || uploading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <ArrowRight className="size-4" />
              )}
              {loading ? "Creating account…" : role === "vendor" ? "Create vendor account" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-sm text-muted-foreground">Loading…</div>}>
      <RegisterForm />
    </Suspense>
  );
}
