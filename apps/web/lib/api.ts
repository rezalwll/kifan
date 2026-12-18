"use client";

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
  };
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
    throw new ApiError(0, "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
  });

  if (response.status === 401 && token && allowRefresh && renew) {
    const next = await renew(token);
    if (next && (!options.method || options.method === "GET")) {
      return request<T>(path, options, next, false);
    }
    if (next) throw new ApiError(401, "نشست تمدید شد. دوباره ثبت کنید.");
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { message?: string | string[] }
      | null;
    const message = Array.isArray(payload?.message)
      ? payload?.message.join("، ")
      : payload?.message ?? "درخواست با خطا روبه‌رو شد";
    throw new ApiError(response.status, message);
  }

  return response.json() as Promise<T>;
}

export const api = {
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
    return request<Array<Record<string, unknown>>>("/categories", {}, token);
  },
  createCategory(
    token: string,
    body: { name: string; type: "EXPENSE" | "INCOME"; color?: string; icon?: string },
  ) {
    return request("/categories", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  accounts(token: string) {
    return request<Array<Record<string, unknown>>>("/accounts", {}, token);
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
    return request<Array<Record<string, unknown>>>("/transactions", {}, token);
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
    return request<Array<Record<string, unknown>>>("/people", {}, token);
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
    return request<Array<Record<string, unknown>>>("/debts", {}, token);
  },
  createDebt(token: string, body: Record<string, unknown>) {
    return request("/debts", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  checks(token: string) {
    return request<Array<Record<string, unknown>>>("/checks", {}, token);
  },
  createCheck(token: string, body: Record<string, unknown>) {
    return request("/checks", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  assets(token: string) {
    return request<Array<Record<string, unknown>>>("/assets", {}, token);
  },
  createAsset(token: string, body: Record<string, unknown>) {
    return request("/assets", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  goals(token: string) {
    return request<Array<Record<string, unknown>>>("/goals", {}, token);
  },
  createGoal(token: string, body: Record<string, unknown>) {
    return request("/goals", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
  loans(token: string) {
    return request<Array<Record<string, unknown>>>("/loans", {}, token);
  },
  createLoan(token: string, body: Record<string, unknown>) {
    return request("/loans", {
      method: "POST",
      body: JSON.stringify(body),
    }, token);
  },
};
