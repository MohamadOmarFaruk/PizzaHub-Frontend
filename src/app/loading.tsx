export default function Loading() {
  return (
    <main
      className="flex min-h-[50vh] items-center justify-center px-5"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
        <span className="size-5 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
        <span className="text-sm font-medium text-muted-foreground">
          Warming up the oven…
        </span>
      </div>
    </main>
  );
}
