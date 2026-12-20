export const SITE_NAME = "PixelMart";
export const SITE_TAGLINE = "Discover, buy and sell digital creative assets.";

// Exactly three roles. Everyone starts as a buyer.
export const ROLES = ["buyer", "seller", "admin"] as const;
export type Role = (typeof ROLES)[number];

// Where each role lands after logging in
export const DASHBOARD_HOME: Record<Role, string> = {
  buyer: "/dashboard/buyer",
  seller: "/dashboard/seller",
  admin: "/dashboard/admin",
};