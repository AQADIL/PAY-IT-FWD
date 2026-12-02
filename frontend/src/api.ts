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
  const response = await fetch(`/api${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(csrf ? { "X-CSRF-Token": decodeURIComponent(csrf) } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail =
      typeof data.detail === "string"
        ? data.detail
        : Array.isArray(data.detail)
          ? data.detail.map((item: any) => item.msg).join(". ")
          : "Не удалось выполнить действие. Попробуйте ещё раз.";
    throw new ApiError(detail, response.status);
  }
  return data;
}

export const post = <T = any>(path: string, body: unknown = {}) =>
  api<T>(path, { method: "POST", body: JSON.stringify(body) });
export const fh = (value: string | number | undefined) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(
    Number(value || 0),
  );
export const date = (value: string | undefined) =>
  value
    ? new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(value))
    : "Время уточняется";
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
export const statusName: Record<string, string> = {
  pending: "На проверке",
  approved: "Опубликовано",
  rejected: "Нужны изменения",
  requested: "Ожидает ответа",
  confirmed: "Согласовано",
  in_progress: "В процессе",
  awaiting_confirmation: "Ожидает подтверждения",
  completed: "Завершено",
  cancelled: "Отменено",
  disputed: "На рассмотрении",
  review: "На рассмотрении",
  submitted: "Результат на проверке",
  claimed: "В работе",
  open: "Можно взять",
  available: "Можно взять",
  paid: "Часы начислены",
  resolved: "Решение принято",
  closed: "Закрыто",
  partially_settled: "Частичная оплата",
};
