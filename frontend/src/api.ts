import { getLocale, localeTag } from "./i18n";
import { commonCopy, statusLabel } from "./locales/common";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function api<T = any>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const csrf = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("csrf_token="))
    ?.split("=")
    .slice(1)
    .join("=");
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": getLocale(),
        ...(csrf ? { "X-CSRF-Token": decodeURIComponent(csrf) } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(commonCopy[getLocale()].networkError, 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail =
      typeof data.detail === "string"
        ? data.detail
        : Array.isArray(data.detail)
          ? data.detail.map((item: any) => item.msg).join(". ")
          : commonCopy[getLocale()].requestFailed;
    throw new ApiError(detail, response.status);
  }
  return data;
}

export const post = <T = any>(path: string, body: unknown = {}) =>
  api<T>(path, { method: "POST", body: JSON.stringify(body) });
export const fh = (value: string | number | undefined) =>
  new Intl.NumberFormat(localeTag(), { maximumFractionDigits: 2 }).format(
    Number(value || 0),
  );
export const date = (value: string | undefined) =>
  value
    ? new Intl.DateTimeFormat(localeTag(), {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(value))
    : commonCopy[getLocale()].unknownTime;
export const requestId = () => crypto.randomUUID();

export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  skills: string;
  bio: string;
  city: string;
  available_fh: string;
  held_fh: string;
  suspended?: boolean;
};
export type Config = {
  demo_enabled?: boolean;
  categories: { id: string; label: string }[];
  community_name: string;
  fund_limit_fh: string;
  quote_rule_version: string;
};
export type Offer = {
  id: string;
  title: string;
  description: string;
  category: string;
  provider_id: string;
  provider_name: string;
  minutes: number;
  skill: number;
  mental: number;
  physical: number;
  price_fh: string;
  status: string;
  mode: string;
  city: string;
  availability: string;
  evidence_url: string;
  moderation_reason?: string;
  founder_backed?: boolean;
  base_price_fh?: string;
  pledge_remaining_fh?: string;
  review_count?: number;
  rating?: number | null;
};
export type Booking = {
  id: string;
  title: string;
  customer_id: string;
  provider_id: string;
  customer_name: string;
  provider_name: string;
  price_fh: string;
  status: string;
  scheduled_at: string;
  created_at: string;
  customer_confirmed: boolean;
  provider_confirmed: boolean;
  customer_started?: boolean;
  provider_started?: boolean;
  reason?: string;
  messages?: any[];
  events?: any[];
  reviews?: { id: string; author_id: string; rating: number; text: string }[];
  appeals?: {
    id: string;
    status: string;
    reason: string;
    resolution_reason?: string;
  }[];
  scope?: string;
};
export const statusName = new Proxy<Record<string, string>>(
  {},
  {
    get: (_target, value: string) => statusLabel(value),
  },
);
