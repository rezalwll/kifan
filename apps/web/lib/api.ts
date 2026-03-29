"use client";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    preferredCurrency: string;
  };
};

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { message?: string | string[] }
      | null;
    const message = Array.isArray(payload?.message)
      ? payload?.message.join("، ")
      : payload?.message ?? "درخواست با خطا روبه‌رو شد";
    throw new Error(message);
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
  me(token: string) {
    return request<AuthResponse["user"]>("/auth/me", {}, token);
  },
  overview(token: string) {
    return request<Record<string, number>>("/reports/overview", {}, token);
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
