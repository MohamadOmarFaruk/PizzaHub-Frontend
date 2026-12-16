import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-xl">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
          <XCircle className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">Payment cancelled</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          No charge was made and your account is unchanged. You can activate
          Vendor Premium whenever you are ready.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/premium"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Try again
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-accent"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
