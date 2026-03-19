import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string | undefined | null) {
  if (!dateString) return "N/A";
  try {
    return format(parseISO(dateString), "MMM d, yyyy");
  } catch {
    return "Invalid Date";
  }
}

export function formatDateTime(dateString: string | undefined | null) {
  if (!dateString) return "N/A";
  try {
    return format(parseISO(dateString), "MMM d, yyyy h:mm a");
  } catch {
    return "Invalid Date";
  }
}

export function formatCurrency(amount: number | string) {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
  }).format(num || 0);
}

// Global Auth Header getter for API calls
export const getAuthOptions = () => {
  const token = localStorage.getItem("florence_admin_token");
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  };
};
