"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import toast from "react-hot-toast";
import { Eye, EyeOff, Loader2, LockKeyhole, Mail, Pizza } from "lucide-react";
import { signIn } from "@/lib/auth-client";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const callbackUrl = (() => {
    const requested = params.get("callbackUrl") || "/dashboard";
    return requested.startsWith("/") && !requested.startsWith("//")
      ? requested
      : "/dashboard";
  })();

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");

    setLoading(true);
    try {
      const { error } = await signIn.email({
        email,
        password,
        rememberMe: true,
        callbackURL: callbackUrl,
      });
      if (error) {
        toast.error(error.message || "Unable to sign in.");
        return;
      }
      toast.success("Welcome back to PizzaHub.");
      router.replace(callbackUrl);
      router.refresh();
    } catch {
      toast.error("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setLoading(true);
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: callbackUrl,
      });
      if (error) toast.error(error.message || "Google login failed.");
    } catch {
      toast.error("Unable to sign in with Google.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-[80vh] items-center justify-center px-4 py-14">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_50%_0%,rgba(239,68,68,0.15),transparent)]" />
      <div className="relative w-full max-w-md">
        <div className="mb-7 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-red-700 text-white shadow-lg shadow-red-600/25">
            <Pizza className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Log in to order pizza or manage your kitchen.
          </p>
        </div>

        <div className="card-surface p-6 sm:p-8">
          <form onSubmit={submit} className="space-y-4">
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
                  autoComplete="current-password"
                  placeholder="Your password"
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
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
            >
              {loading && <Loader2 className="size-4 animate-spin" />}
              {loading ? "Signing in…" : "Log in"}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-card px-3 text-xs uppercase tracking-wide text-muted-foreground">
                or continue with
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void google()}
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background text-sm font-semibold transition hover:bg-accent disabled:opacity-60"
          >
            <Image
              src="https://www.google.com/favicon.ico"
              alt=""
              width={16}
              height={16}
              unoptimized
            />
            Google
          </button>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New to PizzaHub?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-sm text-muted-foreground">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
