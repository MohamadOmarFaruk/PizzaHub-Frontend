"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { Check, Loader2, ShieldBan, ShieldCheck, Trash2, X } from "lucide-react";
import {
  api,
  formatDate,
  formatDateTime,
  money,
  type AdminUser,
  type MenuItem,
  type Order,
  type OrderStatus,
  type Paged,
  type Role,
  type Transaction,
} from "@/lib/pizzahub";
import {
  EmptyState,
  SearchInput,
  SectionHeader,
  Spinner,
  StatusBadge,
  TableShell,
  Td,
  Th,
} from "./ui";

function ReviewActions({
  item,
  busy,
  onReview,
  onDelete,
  className = "",
}: {
  item: MenuItem;
  busy: string | null;
  onReview: (item: MenuItem, action: "approved" | "rejected") => void;
  onDelete: (item: MenuItem) => void;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {item.status !== "approved" && (
        <button
          type="button"
          disabled={busy === item.id}
          onClick={() => onReview(item, "approved")}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
        >
          {busy === item.id ? <Loader2 className="size-3 animate-spin" /> : <Check className="size-3" />}
          Approve
        </button>
      )}
      {item.status !== "rejected" && (
        <button
          type="button"
          disabled={busy === item.id}
          onClick={() => onReview(item, "rejected")}
          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-destructive disabled:opacity-50"
        >
          <X className="size-3" /> Reject
        </button>
      )}
      <button
        type="button"
        disabled={busy === item.id}
        onClick={() => onDelete(item)}
        aria-label={`Delete ${item.itemName}`}
        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-destructive disabled:opacity-50"
      >
        <Trash2 className="size-3" /> Delete
      </button>
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  onPage,
}: {
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 pt-2">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className="rounded-lg border border-border px-4 py-2 text-sm font-medium disabled:opacity-40"
      >
        Previous
      </button>
      <span className="px-2 text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPage(page + 1)}
        className="rounded-lg border border-border px-4 py-2 text-sm font-medium disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}

export function AdminUsers({
  mode,
}: {
  mode: "users" | "vendors" | "customers";
}) {
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [blocked, setBlocked] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [newRole, setNewRole] = useState<Role>("customer");
  const [saving, setSaving] = useState(false);

  const openUser = (row: AdminUser) => {
    setSelected(row);
    setNewRole(row.role);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search) params.set("search", search);
      if (mode !== "users") params.set("role", mode === "vendors" ? "vendor" : "customer");
      if (blocked) params.set("blocked", blocked);
      const result = await api<Paged<AdminUser>>(`/api/admin/users?${params}`);
      setRows(result.data || []);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [mode, page, search, blocked]);

  useEffect(() => {
    void load();
  }, [load]);

  const patchUser = async (payload: Record<string, unknown>, success: string) => {
    if (!selected) return;
    setSaving(true);
    try {
      const result = await api<{ data: AdminUser }>(`/api/admin/users/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      toast.success(success);
      setSelected(result.data);
      setNewRole(result.data.role);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the user.");
    } finally {
      setSaving(false);
    }
  };

  const title =
    mode === "vendors" ? "All Vendors" : mode === "customers" ? "All Customers" : "All Users";

  return (
    <div className="space-y-5">
      <SectionHeader
        title={title}
        description={
          mode === "vendors"
            ? "Every vendor account, plan status and block state."
            : mode === "customers"
              ? "Registered customer accounts."
              : "Every registered account. Block or unblock users and adjust roles."
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search by name or email…" />
        <select
          value={blocked}
          onChange={(event) => { setBlocked(event.target.value); setPage(1); }}
          className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary"
          aria-label="Filter by block state"
        >
          <option value="">Block state: all</option>
          <option value="false">Active only</option>
          <option value="true">Blocked only</option>
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState title="No accounts found" body="Adjust the search or filters to find users." />
      ) : (
        <>
          <TableShell>
            <thead>
              <tr>
                <Th>User</Th>
                <Th className="hidden sm:table-cell">Role</Th>
                <Th className="hidden md:table-cell">Plan</Th>
                <Th className="hidden sm:table-cell">Status</Th>
                <Th className="hidden lg:table-cell">Joined</Th>
                <Th>Action</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-accent/40">
                  <Td>
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <div className="relative size-8 shrink-0 overflow-hidden rounded-full bg-muted sm:size-9">
                        {row.image ? (
                          <Image src={row.image} alt="" fill unoptimized className="object-cover" />
                        ) : (
                          <span className="flex size-full items-center justify-center text-xs font-bold text-primary">
                            {(row.name || row.email).charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 max-w-[130px] sm:max-w-none">
                        <p className="truncate font-medium">{row.name || "—"}</p>
                        <p className="truncate text-xs text-muted-foreground hidden sm:block">{row.email}</p>
                        {row.businessName && (
                          <p className="truncate text-[11px] text-muted-foreground">{row.businessName}</p>
                        )}
                        {row.isBlocked && (
                          <p className="text-[11px] font-semibold text-destructive sm:hidden">Blocked</p>
                        )}
                      </div>
                    </div>
                  </Td>
                  <Td className="hidden sm:table-cell">
                    <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold uppercase">
                      {row.role}
                    </span>
                  </Td>
                  <Td className="hidden md:table-cell">
                    {row.premium ? (
                      <StatusBadge status="premium" />
                    ) : (
                      <span className="text-xs text-muted-foreground">Free</span>
                    )}
                  </Td>
                  <Td className="hidden sm:table-cell">
                    {row.isBlocked ? (
                      <StatusBadge status="blocked" />
                    ) : (
                      <StatusBadge status="active" />
                    )}
                  </Td>
                  <Td className="hidden whitespace-nowrap text-xs lg:table-cell">{formatDate(row.createdAt)}</Td>
                  <Td>
                    <button
                      type="button"
                      onClick={() => openUser(row)}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Manage
                    </button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
        </>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative size-12 overflow-hidden rounded-full bg-muted">
                  {selected.image ? (
                    <Image src={selected.image} alt="" fill unoptimized className="object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center font-bold text-primary">
                      {(selected.name || selected.email).charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-semibold">{selected.name || "Unnamed user"}</p>
                  <p className="text-xs text-muted-foreground">{selected.email}</p>
                </div>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close">
                <X className="size-4" />
              </button>
            </div>

            <dl className="mt-5 space-y-2 text-sm">
              {[
                ["Role", selected.role],
                ["Plan", selected.subscriptionPlan],
                ["Account", selected.isBlocked ? "Blocked" : "Active"],
                ["Email verified", selected.emailVerified ? "Yes" : "No"],
                ["Joined", formatDate(selected.createdAt)],
                ...(selected.businessName ? [["Business", selected.businessName]] : []),
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 border-b border-border/60 py-1.5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium capitalize">{value}</dd>
                </div>
              ))}
            </dl>

            {selected.role !== "admin" && (
              <>
                <div className="mt-5 rounded-xl border border-border bg-background p-4">
                  <label className="block space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Account role
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={newRole}
                        onChange={(event) => setNewRole(event.target.value as Role)}
                        className="h-10 flex-1 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary"
                        aria-label="Change account role"
                      >
                        <option value="customer">Customer</option>
                        <option value="vendor">Vendor</option>
                      </select>
                      <button
                        type="button"
                        disabled={saving || newRole === selected.role}
                        onClick={() => void patchUser({ role: newRole }, `Role updated to ${newRole}.`)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                      >
                        {saving && <Loader2 className="size-3.5 animate-spin" />}
                        Save role
                      </button>
                    </div>
                  </label>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    void patchUser(
                      { isBlocked: !selected.isBlocked },
                      selected.isBlocked ? "User unblocked." : "User blocked.",
                    )
                  }
                  className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold disabled:opacity-60 ${
                    selected.isBlocked
                      ? "border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
                      : "border-destructive/40 text-destructive hover:bg-destructive/10"
                  }`}
                >
                  {selected.isBlocked ? (
                    <ShieldCheck className="size-4" aria-hidden="true" />
                  ) : (
                    <ShieldBan className="size-4" aria-hidden="true" />
                  )}
                  {selected.isBlocked ? "Unblock this account" : "Block this account"}
                </button>
              </>
            )}

            <p className="mt-3 text-xs text-muted-foreground">
              Premium is never toggled manually — it only activates after a verified
              Stripe payment. Admin accounts cannot be blocked from here.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminMenuItems({ approvalsOnly = false }: { approvalsOnly?: boolean }) {
  const [rows, setRows] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(approvalsOnly ? "pending" : "");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      const result = await api<Paged<MenuItem>>(`/api/admin/menu-items?${params}`);
      setRows(result.data || []);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load menu items.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const review = async (item: MenuItem, action: "approved" | "rejected") => {
    let reason = "";
    if (action === "rejected") {
      const answer = window.prompt(
        `Reason for rejecting “${item.itemName}”?`,
        "Needs better photos and description.",
      );
      if (answer === null) return;
      reason = answer;
    }
    setBusy(item.id);
    try {
      await api(`/api/admin/menu-items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: action, rejectionReason: reason }),
      });
      toast.success(`Item ${action}.`);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed.");
    } finally {
      setBusy("");
    }
  };

  const remove = async (item: MenuItem) => {
    if (!window.confirm(`Delete “${item.itemName}” from the marketplace? This cannot be undone.`)) {
      return;
    }
    setBusy(item.id);
    try {
      await api(`/api/admin/menu-items/${item.id}`, { method: "DELETE" });
      toast.success("Item deleted.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the item.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title={approvalsOnly ? "Menu Approvals" : "All Menu Items"}
        description={
          approvalsOnly
            ? "Review newly submitted items before they appear publicly."
            : "Every menu item on the platform, regardless of status."
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search items or vendors…" />
        {!approvalsOnly && (
          <select
            value={status}
            onChange={(event) => { setStatus(event.target.value); setPage(1); }}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="inactive">Inactive</option>
          </select>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState
          title={approvalsOnly ? "Nothing waiting for approval" : "No menu items found"}
          body={approvalsOnly ? "New vendor submissions will appear here." : "Try a different search or status."}
        />
      ) : (
        <>
          <TableShell>
            <thead>
              <tr>
                <Th>Item</Th>
                <Th className="hidden md:table-cell">Vendor</Th>
                <Th className="hidden lg:table-cell">Category</Th>
                <Th className="hidden lg:table-cell">Location</Th>
                <Th className="hidden sm:table-cell">Price</Th>
                <Th className="hidden sm:table-cell">Status</Th>
                <Th className="hidden xl:table-cell">Submitted</Th>
                <Th className="hidden sm:table-cell">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id} className="hover:bg-accent/40">
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="relative size-10 overflow-hidden rounded-lg bg-muted">
                        {item.image && (
                          <Image src={item.image} alt="" fill unoptimized className="object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="max-w-[130px] truncate font-medium sm:max-w-none">{item.itemName}</p>
                        <p className="hidden max-w-[220px] truncate text-xs text-muted-foreground sm:block">{item.description}</p>
                        <div className="flex items-center gap-2 pt-2 sm:hidden">
                          <StatusBadge status={item.status} />
                        </div>
                        <ReviewActions
                          item={item}
                          busy={busy}
                          onReview={(target, action) => void review(target, action)}
                          onDelete={(target) => void remove(target)}
                          className="flex-wrap pt-2 sm:hidden"
                        />
                      </div>
                    </div>
                  </Td>
                  <Td className="hidden md:table-cell">
                    <p className="text-sm">{item.vendorName}</p>
                    <p className="hidden text-xs text-muted-foreground sm:block">{item.vendorEmail}</p>
                  </Td>
                  <Td className="hidden whitespace-nowrap text-xs lg:table-cell">{item.category}</Td>
                  <Td className="hidden max-w-[140px] truncate text-xs lg:table-cell">{item.location || "—"}</Td>
                  <Td className="hidden font-semibold sm:table-cell">{money(item.price)}</Td>
                  <Td className="hidden sm:table-cell"><StatusBadge status={item.status} /></Td>
                  <Td className="hidden whitespace-nowrap text-xs xl:table-cell">{formatDate(item.createdAt)}</Td>
                  <Td className="hidden sm:table-cell">
                    <ReviewActions
                      item={item}
                      busy={busy}
                      onReview={(target, action) => void review(target, action)}
                      onDelete={(target) => void remove(target)}
                      className="flex-wrap gap-2"
                    />
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}

export function AdminOrders() {
  const [rows, setRows] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      const result = await api<Paged<Order>>(`/api/admin/orders?${params}`);
      setRows(result.data || []);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const statuses: Array<{ value: "" | OrderStatus; label: string }> = [
    { value: "", label: "All statuses" },
    { value: "pending", label: "Pending" },
    { value: "accepted", label: "Accepted" },
    { value: "rejected", label: "Rejected" },
    { value: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="space-y-5">
      <SectionHeader
        title="All Orders"
        description="Read-only view of every customer order across the marketplace."
      />
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search item, customer or vendor…" />
        <select
          value={status}
          onChange={(event) => { setStatus(event.target.value); setPage(1); }}
          className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary"
          aria-label="Filter orders by status"
        >
          {statuses.map((item) => (
            <option key={item.value} value={item.value}>{item.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState title="No orders found" body="Adjust the filters to inspect other orders." />
      ) : (
        <>
          <TableShell>
            <thead>
              <tr>
                <Th>Item</Th>
                <Th>Customer</Th>
                <Th className="hidden xl:table-cell">Vendor</Th>
                <Th className="hidden sm:table-cell">Price</Th>
                <Th className="hidden md:table-cell">Delivery</Th>
                <Th className="hidden lg:table-cell">Message</Th>
                <Th>Status</Th>
                <Th className="hidden xl:table-cell">Placed</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => (
                <tr key={order.id} className="hover:bg-accent/40">
                  <Td className="font-medium">{order.itemName}</Td>
                  <Td>
                    <p>{order.customerName}</p>
                    <p className="hidden text-xs text-muted-foreground sm:block">{order.customerEmail}</p>
                  </Td>
                  <Td className="hidden text-xs xl:table-cell">{order.vendorName}</Td>
                  <Td className="hidden font-semibold sm:table-cell">{money(order.price)}</Td>
                  <Td className="hidden max-w-[220px] text-xs md:table-cell">
                    <p className="font-medium">{order.deliveryDate || "—"}</p>
                    <p className="truncate text-muted-foreground" title={order.deliveryAddress}>
                      {order.deliveryAddress || "—"}
                    </p>
                  </Td>
                  <Td className="hidden max-w-[160px] truncate text-xs text-muted-foreground lg:table-cell">
                    {order.message || "—"}
                  </Td>
                  <Td><StatusBadge status={order.status} /></Td>
                  <Td className="hidden whitespace-nowrap text-xs xl:table-cell">{formatDateTime(order.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}

export function AdminTransactions() {
  const [rows, setRows] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ data: Transaction[] }>("/api/admin/transactions")
      .then((result) => setRows(result.data || []))
      .catch((error) =>
        toast.error(error instanceof Error ? error.message : "Could not load transactions."),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Platform Transactions"
        description="Read-only record of verified Vendor Premium payments. Admins cannot edit transactions."
      />

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          body="Verified Vendor Premium payments will appear here."
        />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <Th>Vendor</Th>
              <Th className="hidden sm:table-cell">Plan</Th>
              <Th>Amount</Th>
              <Th>Status</Th>
              <Th className="hidden md:table-cell">Checkout session</Th>
              <Th className="hidden lg:table-cell">Created</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((transaction) => (
              <tr key={transaction.id} className="hover:bg-accent/40">
                <Td>
                  <p className="font-medium">{transaction.vendorName || "—"}</p>
                  <p className="hidden text-xs text-muted-foreground sm:block">{transaction.vendorEmail}</p>
                </Td>
                <Td className="hidden text-xs uppercase sm:table-cell">{transaction.plan}</Td>
                <Td className="font-semibold">
                  {money(transaction.amount, transaction.currency?.toUpperCase() || "USD")}
                </Td>
                <Td><StatusBadge status={transaction.status} /></Td>
                <Td className="hidden md:table-cell">
                  <code className="rounded bg-muted px-1.5 py-1 text-[11px]">
                    {transaction.stripeSessionId.slice(0, 22)}…
                  </code>
                </Td>
                <Td className="hidden whitespace-nowrap text-xs lg:table-cell">{formatDate(transaction.createdAt)}</Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}

      <p className="text-xs text-muted-foreground">
        Transactions are created by the server after Stripe confirms a Vendor Premium
        payment (webhook or server-side verification). This list is intentionally
        read-only.
      </p>
    </div>
  );
}

export function AdminSettings() {
  return (
    <div className="space-y-5">
      <SectionHeader title="Settings" description="Marketplace rules enforced by the API." />
      <div className="grid gap-4 md:grid-cols-2">
        {[
          {
            title: "Payments",
            body: "Vendor Premium is a one-time Stripe payment with server-side verification and a signed webhook. Customer orders do not use Stripe.",
          },
          {
            title: "Menu approval",
            body: "Every new or edited menu item is set to pending and must be approved by an admin before it is public.",
          },
          {
            title: "Orders",
            body: "Customers place orders directly. Vendors accept or reject each request, and duplicate active orders are blocked.",
          },
          {
            title: "Accounts",
            body: "Admins manage roles and can block or unblock customers and vendors. Premium can never be toggled manually.",
          },
        ].map((card) => (
          <div key={card.title} className="card-surface p-5">
            <h2 className="font-semibold">{card.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{card.body}</p>
          </div>
        ))}
      </div>
      <div className="card-surface p-5">
        <h2 className="font-semibold">Marketplace links</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Link href="/browse-pizza" className="rounded-lg border border-border px-3 py-2 hover:bg-accent">
            Browse the menu
          </Link>
          <Link href="/dashboard/approvals" className="rounded-lg border border-border px-3 py-2 hover:bg-accent">
            Approvals
          </Link>
          <Link href="/dashboard/transactions" className="rounded-lg border border-border px-3 py-2 hover:bg-accent">
            Transactions
          </Link>
        </div>
      </div>
    </div>
  );
}
