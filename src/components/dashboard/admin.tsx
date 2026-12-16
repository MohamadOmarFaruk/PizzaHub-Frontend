"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { Check, Loader2, Trash2, X } from "lucide-react";
import {
  api,
  formatDate,
  formatDateTime,
  money,
  type AdminUser,
  type Order,
  type Paged,
  type PaymentRecord,
  type Product,
  type OrderStatus,
  type Role,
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
  const [role, setRole] = useState("");
  const [premium, setPremium] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [newRole, setNewRole] = useState<Role>("user");
  const [savingRole, setSavingRole] = useState(false);

  const openUser = (row: AdminUser) => {
    setSelected(row);
    setNewRole(row.role);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (mode === "users") {
        const params = new URLSearchParams({ page: String(page), limit: "20" });
        if (search) params.set("search", search);
        if (role) params.set("role", role);
        if (premium) params.set("premium", premium);
        const result = await api<Paged<AdminUser>>(`/api/admin/users?${params}`);
        setRows(result.data || []);
        setTotalPages(result.pagination?.totalPages || 1);
      } else {
        const result = await api<{ data: AdminUser[] }>(
          `/api/admin/${mode === "vendors" ? "vendors" : "customers"}`,
        );
        const term = search.toLowerCase();
        setRows(
          (result.data || []).filter(
            (row) =>
              !term ||
              row.name.toLowerCase().includes(term) ||
              row.email.toLowerCase().includes(term),
          ),
        );
        setTotalPages(1);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [mode, page, search, role, premium]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateRole = async () => {
    if (!selected) return;
    setSavingRole(true);
    try {
      await api(`/api/admin/users/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      });
      toast.success(`Role updated to ${newRole}.`);
      setSelected(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update role.");
    } finally {
      setSavingRole(false);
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
            ? "Every vendor, their Premium status and pizza footprint."
            : mode === "customers"
              ? "Registered customers with order activity."
              : "Every registered account in PizzaHub."
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search by name or email…" />
        {mode === "users" && (
          <>
            <select
              value={role}
              onChange={(event) => { setRole(event.target.value); setPage(1); }}
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary"
              aria-label="Filter by role"
            >
              <option value="">All roles</option>
              <option value="user">Customers</option>
              <option value="vendor">Vendors</option>
              <option value="admin">Admins</option>
            </select>
            <select
              value={premium}
              onChange={(event) => { setPremium(event.target.value); setPage(1); }}
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary"
              aria-label="Filter by premium"
            >
              <option value="">Premium: all</option>
              <option value="true">Premium only</option>
              <option value="false">Non-premium</option>
            </select>
          </>
        )}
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
                <Th>Role</Th>
                <Th>Premium</Th>
                {mode !== "users" && <Th>{mode === "vendors" ? "Products" : "Orders"}</Th>}
                {mode !== "users" && <Th>{mode === "vendors" ? "Orders" : "Spent"}</Th>}
                <Th>Joined</Th>
                <Th>Action</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-accent/40">
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="relative size-9 shrink-0 overflow-hidden rounded-full bg-muted">
                        {row.image ? (
                          <Image src={row.image} alt="" fill unoptimized className="object-cover" />
                        ) : (
                          <span className="flex size-full items-center justify-center text-xs font-bold text-primary">
                            {(row.name || row.email).charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{row.name || "—"}</p>
                        <p className="truncate text-xs text-muted-foreground">{row.email}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold uppercase">
                      {row.role}
                    </span>
                  </Td>
                  <Td>{row.premium ? <StatusBadge status="approved" /> : <span className="text-xs text-muted-foreground">Free</span>}</Td>
                  {mode !== "users" && <Td>{row.products ?? row.orders ?? 0}</Td>}
                  {mode !== "users" && <Td>{mode === "vendors" ? row.orders ?? 0 : money(row.spent || 0)}</Td>}
                  <Td>{formatDate(row.createdAt)}</Td>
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
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6">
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
                ["Premium", selected.premium ? "Active (lifetime)" : "Not active"],
                ["Email verified", selected.emailVerified ? "Yes" : "No"],
                ["Joined", formatDate(selected.createdAt)],
                ...(selected.products !== undefined ? [["Pizzas", String(selected.products)]] : []),
                ...(selected.orders !== undefined ? [["Orders", String(selected.orders)]] : []),
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 border-b border-border/60 py-1.5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium capitalize">{value}</dd>
                </div>
              ))}
            </dl>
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
                    <option value="user">Customer (user)</option>
                    <option value="vendor">Vendor (restaurant)</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button
                    type="button"
                    disabled={savingRole || newRole === selected.role}
                    onClick={() => void updateRole()}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                  >
                    {savingRole && <Loader2 className="size-3.5 animate-spin" />}
                    Save role
                  </button>
                </div>
              </label>
              <p className="mt-2 text-xs text-muted-foreground">
                Vendor Premium is never toggled here — it can only be activated by a
                verified Stripe payment. You cannot change your own role.
              </p>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Passwords and authentication tokens are never exposed here.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminProducts({ approvalsOnly = false }: { approvalsOnly?: boolean }) {
  const [rows, setRows] = useState<Product[]>([]);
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
      const result = await api<Paged<Product>>(`/api/admin/products?${params}`);
      setRows(result.data || []);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const review = async (product: Product, action: "approve" | "reject") => {
    let reason = "";
    if (action === "reject") {
      const answer = window.prompt(`Reason for rejecting “${product.name}”?`, "Needs better photos and description.");
      if (answer === null) return;
      reason = answer;
    }
    setBusy(product.id);
    try {
      await api(`/api/admin/products/${product.id}/${action}`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      });
      toast.success(`Pizza ${action === "approve" ? "approved" : "rejected"}.`);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed.");
    } finally {
      setBusy("");
    }
  };

  const remove = async (product: Product) => {
    if (!window.confirm(`Delete “${product.name}” from the marketplace? This cannot be undone.`)) {
      return;
    }
    setBusy(product.id);
    try {
      await api(`/api/admin/products/${product.id}`, { method: "DELETE" });
      toast.success("Pizza deleted.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete pizza.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title={approvalsOnly ? "Product Approvals" : "All Products"}
        description={
          approvalsOnly
            ? "Review newly submitted pizzas before they go public."
            : "Every pizza on the platform, regardless of status."
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search pizzas…" />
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
          </select>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState
          title={approvalsOnly ? "Nothing waiting for approval" : "No pizzas found"}
          body={approvalsOnly ? "New vendor submissions will appear here." : "Try a different search or status."}
        />
      ) : (
        <>
          <TableShell>
            <thead>
              <tr>
                <Th>Pizza</Th>
                <Th>Vendor</Th>
                <Th>Category</Th>
                <Th>Price</Th>
                <Th>Status</Th>
                <Th>Submitted</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((product) => (
                <tr key={product.id} className="hover:bg-accent/40">
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="relative size-10 overflow-hidden rounded-lg bg-muted">
                        {product.image && (
                          <Image src={product.image} alt="" fill unoptimized className="object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{product.name}</p>
                        <p className="max-w-[220px] truncate text-xs text-muted-foreground">{product.description}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <p className="text-sm">{product.vendorName}</p>
                    <p className="text-xs text-muted-foreground">{product.vendorEmail}</p>
                  </Td>
                  <Td className="whitespace-nowrap text-xs">{product.category}</Td>
                  <Td className="font-semibold">{money(product.price)}</Td>
                  <Td><StatusBadge status={product.status} /></Td>
                  <Td className="whitespace-nowrap text-xs">{formatDate(product.createdAt)}</Td>
                  <Td>
                    <div className="flex gap-2">
                      {product.status !== "approved" && (
                        <button
                          type="button"
                          disabled={busy === product.id}
                          onClick={() => void review(product, "approve")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          {busy === product.id ? <Loader2 className="size-3 animate-spin" /> : <Check className="size-3" />}
                          Approve
                        </button>
                      )}
                      {product.status !== "rejected" && (
                        <button
                          type="button"
                          disabled={busy === product.id}
                          onClick={() => void review(product, "reject")}
                          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-destructive disabled:opacity-50"
                        >
                          <X className="size-3" /> Reject
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy === product.id}
                        onClick={() => void remove(product)}
                        aria-label={`Delete ${product.name}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-destructive disabled:opacity-50"
                      >
                        <Trash2 className="size-3" /> Delete
                      </button>
                    </div>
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
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="space-y-5">
      <SectionHeader title="All Orders" description="Every order across the marketplace." />
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search pizza or customer…" />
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
                <Th>Pizza</Th>
                <Th>Customer</Th>
                <Th>Vendor</Th>
                <Th>Qty</Th>
                <Th>Total</Th>
                <Th>Delivery</Th>
                <Th>Status</Th>
                <Th>Placed</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => (
                <tr key={order.id} className="hover:bg-accent/40">
                  <Td className="font-medium">{order.productName}</Td>
                  <Td>
                    <p>{order.customerName}</p>
                    <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
                  </Td>
                  <Td className="text-xs">{order.vendorId.slice(0, 8)}…</Td>
                  <Td>{order.quantity}</Td>
                  <Td className="font-semibold">{money(order.total)}</Td>
                  <Td className="max-w-[220px] text-xs">
                    <p className="font-medium">{order.deliveryDate || "—"}</p>
                    <p className="truncate text-muted-foreground" title={order.deliveryAddress}>
                      {order.deliveryAddress || "—"}
                    </p>
                  </Td>
                  <Td>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge status={order.status} />
                      {order.paymentStatus === "paid" && <StatusBadge status="paid" />}
                    </div>
                  </Td>
                  <Td className="whitespace-nowrap text-xs">{formatDateTime(order.createdAt)}</Td>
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

export function AdminPayments() {
  const [rows, setRows] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ data: PaymentRecord[] }>("/api/admin/payments?limit=50")
      .then((result) => setRows(result.data || []))
      .catch((error) =>
        toast.error(error instanceof Error ? error.message : "Could not load payments."),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Platform Transactions"
        description="Every verified Stripe payment on PizzaHub: Vendor Premium activations and paid pizza orders."
      />

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          body="Verified Vendor Premium and pizza order payments will appear here."
        />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <Th>Type</Th>
              <Th>Customer / Vendor</Th>
              <Th>Details</Th>
              <Th>Amount</Th>
              <Th>Status</Th>
              <Th>Checkout session</Th>
              <Th>Paid</Th>
              <Th>Verified</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((payment) => (
              <tr key={`${payment.type || "premium"}-${payment.id}`} className="hover:bg-accent/40">
                <Td>
                  <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold uppercase">
                    {payment.type === "order" ? "Order" : "Premium"}
                  </span>
                </Td>
                <Td>
                  <p className="font-medium">{payment.userName}</p>
                  <p className="text-xs text-muted-foreground">{payment.userEmail}</p>
                </Td>
                <Td className="max-w-[180px] truncate text-xs">
                  {payment.description || (payment.type === "order" ? "Pizza order" : "Vendor Premium")}
                </Td>
                <Td className="font-semibold">{money(payment.amount, payment.currency?.toUpperCase() || "USD")}</Td>
                <Td><StatusBadge status={payment.status} /></Td>
                <Td>
                  <code className="rounded bg-muted px-1.5 py-1 text-[11px]">
                    {payment.stripeSessionId.slice(0, 22)}…
                  </code>
                </Td>
                <Td className="whitespace-nowrap text-xs">{formatDate(payment.createdAt)}</Td>
                <Td className="whitespace-nowrap text-xs">{formatDate(payment.verifiedAt)}</Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}

      <p className="text-xs text-muted-foreground">
        Transactions are recorded only after the server verifies the Stripe Checkout
        Session directly with Stripe. No webhooks are used.
      </p>
    </div>
  );
}

export function AdminSettings() {
  return (
    <div className="space-y-5">
      <SectionHeader title="Settings" description="Marketplace configuration overview." />
      <div className="grid gap-4 md:grid-cols-2">
        {[
          {
            title: "Payments",
            body: "Vendor Premium and pizza orders are paid through Stripe Checkout. Verification is server-side and webhooks are disabled.",
          },
          {
            title: "Product approval",
            body: "Every new or edited pizza is set to pending and must be approved by an admin before it is public.",
          },
          {
            title: "Orders",
            body: "Customers pay via Stripe Checkout; the order is created automatically once payment is verified. Vendors accept or reject each order.",
          },
          {
            title: "Accounts",
            body: "Admins manage registered users and can change account roles here. Vendor Premium is only activated by a verified Stripe payment.",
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
            Browse pizza
          </Link>
          <Link href="/dashboard/approvals" className="rounded-lg border border-border px-3 py-2 hover:bg-accent">
            Approvals
          </Link>
          <Link href="/dashboard/payments" className="rounded-lg border border-border px-3 py-2 hover:bg-accent">
            Payment records
          </Link>
        </div>
      </div>
    </div>
  );
}
