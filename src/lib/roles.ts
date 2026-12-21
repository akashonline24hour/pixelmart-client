import type { Role } from "@/lib/constants";

// Anything unexpected is treated as the least powerful role
export function toRole(value: unknown): Role {
  return value === "seller" || value === "admin" ? value : "buyer";
}