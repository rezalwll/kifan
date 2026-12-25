"use client";

import type {
  AdminOverviewData, AdminUser, NewTicket, PageResult, TicketPreview, TicketSettings, TicketThread,
} from "./support";

const publicUrl = process.env.NEXT_PUBLIC_API_URL;
export const API_URL = publicUrl && !/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/)/.test(publicUrl)
  ? publicUrl.replace(/\/$/, "") : "/api";

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    preferredCurrency: "TOMAN" | "RIAL";
    isAdmin?: boolean;
  };
};

export type Transaction = {
  id: string;
  description: string | null;
  account: Pick<Account, "id" | "name" | "currency">;
  toAccount: { name: string } | null;
  category: { id: string; name: string } | null;
  type: "INCOME" | "EXPENSE" | "TRANSFER";
  date: string;
  amount: string;
};

export type Account = {
  id: string;
  name: string;
  currency: AuthResponse["user"]["preferredCurrency"];
  type: "CASH" | "BANK_ACCOUNT" | "CARD" | "WALLET" | "INVESTMENT" | "OTHER";
  currentBalance: string;
  isActive: boolean;
};

export type Asset = {
  id: string;
  type: "GOLD" | "CASH" | "FOREIGN_CURRENCY" | "CRYPTO" | "STOCK" | "CAR" | "PROPERTY" | "BANK_DEPOSIT" | "OTHER";
  name: string;
  quantity: string;
  unit: string;
  unitValue: string;
  totalValue: string;
};

export type Person = { id: string; name: string; phone: string | null; note: string | null };
export type Category = {
  id: string;
  name: string;
  type: "EXPENSE" | "INCOME";
  isActive: boolean;
  monthlyDefaultBudget: string | null;
};

export type Goal = {
  id: string;
  name: string;
  currentAmount: string;
  targetAmount: string;
  targetDate: string | null;
  status: "ACTIVE" | "COMPLETED" | "CANCELLED";
};

export type Loan = {
  id: string;
  name: string;
  principalAmount: string;
  status: "ACTIVE" | "PAID" | "CANCELLED";
  installments: {
    id: string;
    installmentNumber: number;
    dueDate: string;
    amount: string;
    status: "UNPAID" | "PAID" | "OVERDUE";
  }[];
};

export type Debt = {
  id: string;
  person: { name: string };
  type: "I_OWE" | "OWES_ME";
  amount: string;
  settledAmount: string;
  dueDate: string | null;
  status: "OPEN" | "PARTIAL" | "SETTLED";
};

export type Check = {
  id: string;
  checkNumber: string;
  bankName: string;
  person: { name: string } | null;
  type: "ISSUED" | "RECEIVED";
  dueDate: string;
  amount: string;
  status: "PENDING" | "CLEARED" | "BOUNCED" | "CANCELLED" | "TRANSFERRED";
};

export type Activity = {
  asOf: string;
  accounts: { id: string; name: string; currentBalance: string }[];
  recent: {
    id: string;
    description: string | null;
    account: { name: string };
    category: { name: string } | null;
    type: "INCOME" | "EXPENSE" | "TRANSFER";
    date: string;
    amount: string;
  }[];
  flow: { type: "INCOME" | "EXPENSE"; date: string; amount: string }[];
};

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

type Renew = (expiredToken: string) => Promise<string | null>;
let renew: Renew | undefined;

export function onUnauthorized(handler: Renew) {
  renew = handler;
  return () => { if (renew === handler) renew = undefined; };
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
  allowRefresh = true,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
    cache: "no-store",
  }).catch(() => {
    throw new ApiError(0, "ارتباط با سرور برقرار نشد، دوباره تلاش کنید");
  });

  if (response.status === 401 && token && allowRefresh && renew) {
    const next = await renew(token);
    if (next && (!options.method || options.method === "GET")) {
      return request<T>(path, options, next, false);
    }
    if (next) throw new ApiError(401, "نشست تمدید شد، دوباره ثبت کنید");
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { message?: string | string[] }
      | null;
    const messages = Array.isArray(payload?.message) ? payload.message : [payload?.message];
    const localized = messages.filter((message): message is string =>
      typeof message === "string" && /\p{Script=Arabic}/u.test(message));
    const message = localized.join("، ") || (response.status === 400
      ? "اطلاعات واردشده را بررسی کن"
      : "درخواست انجام نشد، دوباره تلاش کن");
    throw new ApiError(response.status, message);
  }

  return response.json() as Promise<T>;
}

export const api = {
  supportTickets(token: string, page: number) {
    return request<PageResult<TicketPreview>>(`/support/tickets?page=${page}`, {}, token);
  },
  createTicket(token: string, body: NewTicket) {
    return request<{ id: string }>("/support/tickets", { method: "POST", body: JSON.stringify(body) }, token);
  },
  ticket(token: string, id: string, admin: boolean) {
    return request<TicketThread>(`${admin ? "/admin/support" : "/support/tickets"}/${encodeURIComponent(id)}`, {}, token);
  },
  replyToTicket(token: string, id: string, message: string, admin: boolean) {
    return request<TicketThread>(`${admin ? "/admin/support" : "/support/tickets"}/${encodeURIComponent(id)}/replies`,
      { method: "POST", body: JSON.stringify({ message }) }, token);
  },
  resolveTicket(token: string, id: string) {
    return request<TicketThread>(`/support/tickets/${encodeURIComponent(id)}/resolve`, { method: "PATCH" }, token);
  },
  updateTicket(token: string, id: string, body: TicketSettings) {
    return request<TicketThread>(`/admin/support/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) }, token);
  },
  supportInbox(token: string, query: URLSearchParams) {
    return request<PageResult<TicketPreview>>(`/admin/support?${query}`, {}, token);
  },
  adminOverview(token: string) {
    return request<AdminOverviewData>("/admin/overview", {}, token);
  },
  adminUsers(token: string, query: URLSearchParams) {
    return request<PageResult<AdminUser>>(`/admin/users?${query}`, {}, token);
  },
  register(body: {
    fullName: string;
    email: string;
    password: string;
    preferredCurrency: "TOMAN" | "RIAL";
  }) {
    return request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  login(body: { email: string; password: string }) {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  refresh(refreshToken: string) {
    return request<AuthResponse>("/auth/refresh", {
      method: "POST", body: JSON.stringify({ refreshToken }),
    });
  },
  logout(refreshToken: string) {
    return request("/auth/logout", {
      method: "POST", body: JSON.stringify({ refreshToken }), keepalive: true,
    });
  },
  me(token: string) {
    return request<AuthResponse["user"]>("/auth/me", {}, token, false);
  },
  overview(token: string) {
    return request<Record<string, number | string>>("/reports/overview", {}, token);
  },
  activity(token: string) {
    return request<Activity>("/reports/activity", {}, token);
  },
  categories(token: string) {
    return request<Category[]>("/categories", {}, token);
  },
  createCategory(
    token: string,
    body: { name: string; type: "EXPENSE" | "INCOME"; color?: string; icon?: string; monthlyDefaultBudget?: string },
  ) {
    return request("/categories", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  updateCategoryBudget(token: string, id: string, monthlyDefaultBudget: string | null) {
    return request<Category>(`/categories/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ monthlyDefaultBudget }),
    }, token);
  },
  accounts(token: string) {
    return request<Account[]>("/accounts", {}, token);
  },
  createAccount(
    token: string,
    body: {
      name: string;
      type: "CASH" | "BANK_ACCOUNT" | "CARD" | "WALLET" | "INVESTMENT" | "OTHER";
      initialBalance: string;
      currency: "TOMAN" | "RIAL";
    },
  ) {
    return request("/accounts", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  transactions(token: string) {
    return request<Transaction[]>("/transactions", {}, token);
  },
  createTransaction(
    token: string,
    body: Record<string, unknown>,
  ) {
    return request("/transactions", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  people(token: string) {
    return request<Person[]>("/people", {}, token);
  },
  createPerson(
    token: string,
    body: { name: string; phone?: string; note?: string },
  ) {
    return request("/people", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  debts(token: string) {
    return request<Debt[]>("/debts", {}, token);
  },
  createDebt(token: string, body: Record<string, unknown>) {
    return request("/debts", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  checks(token: string) {
    return request<Check[]>("/checks", {}, token);
  },
  createCheck(token: string, body: Record<string, unknown>) {
    return request("/checks", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  assets(token: string) {
    return request<Asset[]>("/assets", {}, token);
  },
  createAsset(token: string, body: Omit<Asset, "id" | "totalValue">) {
    return request("/assets", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  goals(token: string) {
    return request<Goal[]>("/goals", {}, token);
  },
  createGoal(token: string, body: Record<string, unknown>) {
    return request("/goals", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  updateGoalProgress(token: string, id: string, currentAmount: string) {
    return request<Goal>(`/goals/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ currentAmount }),
    }, token);
  },
  loans(token: string) {
    return request<Loan[]>("/loans", {}, token);
  },
  createLoan(token: string, body: Record<string, unknown>) {
    return request("/loans", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
};
