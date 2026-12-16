"use client";

import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api-url";

export { API_URL };

export type Role = "user" | "vendor" | "admin";
export type ProductStatus = "pending" | "approved" | "rejected";
export type OrderStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "completed";

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  status: ProductStatus;
  vendorId: string;
  vendorName: string;
  vendorEmail: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
};

export type Order = {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  vendorId: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  total: number;
  status: OrderStatus;
  deliveryDate: string;
  deliveryAddress: string;
  paymentStatus: string;
  paymentProvider?: string;
  stripeSessionId?: string;
  paidAt?: string | null;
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
  premium: boolean;
  createdAt: string | null;
  emailVerified: boolean;
  products?: number;
  approvedProducts?: number;
  orders?: number;
  spent?: number;
};

export type PaymentRecord = {
  id: string;
  type?: "premium" | "order";
  userId: string;
  userName: string;
  userEmail: string;
  stripeSessionId: string;
  stripePaymentIntentId: string;
  priceId: string;
  amount: number;
  currency: string;
  status: string;
  description?: string;
  createdAt: string;
  verifiedAt: string | null;
};

export const CATEGORIES = [
  "Margherita Pizza",
  "Pepperoni Pizza",
  "Cheese Pizza",
  "BBQ Chicken Pizza",
  "Chicken Pizza",
  "Beef Pizza",
  "Seafood Pizza",
  "Vegetable Pizza",
  "Special Pizza",
];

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
