"use client";

import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api-url";

export { API_URL };

export type Role = "customer" | "vendor" | "admin";
export type MenuItemStatus = "pending" | "approved" | "rejected" | "inactive";
export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export type MenuItem = {
  id: string;
  itemName: string;
  description: string;
  price: number;
  category: string;
  location: string;
  images: string[];
  image: string;
  status: MenuItemStatus;
  vendorId: string;
  vendorName: string;
  vendorEmail: string;
  vendorPremium?: boolean;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
};

export type MenuItemVendor = {
  id: string;
  name: string;
  businessName: string;
  description: string;
  address: string;
  phone: string;
  image: string;
  premium: boolean;
};

export type MenuItemDetails = MenuItem & {
  vendor: MenuItemVendor | null;
  vendorPremium?: boolean;
};

export type OrderHistoryEntry = {
  status: OrderStatus;
  at: string;
  by: string;
};

export type Order = {
  id: string;
  itemId: string;
  itemName: string;
  itemImage: string;
  itemCategory: string;
  vendorId: string;
  vendorName: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  price: number;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
  status: OrderStatus;
  statusHistory: OrderHistoryEntry[];
  paymentStatus?: "paid" | "refund_pending" | "refunded";
  paymentProvider?: "stripe";
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paged<T> = {
  success: boolean;
  data: T[];
  pagination: Pagination;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image: string;
  role: Role;
  isBlocked: boolean;
  premium: boolean;
  subscriptionPlan: "free" | "premium";
  businessName: string;
  createdAt: string | null;
  emailVerified: boolean;
};

export type Transaction = {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorEmail: string;
  plan: string;
  amount: number;
  currency: string;
  status: string;
  stripeSessionId: string;
  stripeSubscriptionId?: string | null;
  createdAt: string;
};

export const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

export const LOCATIONS = [
  "Gulberg, Lahore",
  "DHA, Lahore",
  "Clifton, Karachi",
  "Banani, Dhaka",
  "PizzaHub Kitchen",
];

export const FREE_PLAN_ACTIVE_LIMIT = 3;

export class ApiError extends Error {
  code?: string;
  status: number;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function bearerToken() {
  try {
    const { data } = await authClient.$fetch<{ token: string }>("/token", {
      method: "GET",
    });
    return data?.token || null;
  } catch {
    return null;
  }
}

export async function api<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await bearerToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload && typeof payload.message === "string"
        ? payload.message
        : `Request failed (${response.status})`;
    throw new ApiError(message, response.status, payload?.code);
  }

  return payload as T;
}

export async function uploadImage(file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });

  const result = await api<{ url: string }>("/api/uploads/image", {
    method: "POST",
    body: JSON.stringify({ image: dataUrl }),
  });

  return result.url;
}

export { money, formatDate, formatDateTime } from "@/lib/format";
