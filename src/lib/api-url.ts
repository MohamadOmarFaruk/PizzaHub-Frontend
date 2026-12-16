// Server-safe API base URL. Keep this module free of "use client" so server
// components can use it for data fetching.
export const API_URL = (
  process.env.NEXT_PUBLIC_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");
