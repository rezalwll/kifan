"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api, ApiError, onUnauthorized, type AuthResponse } from "../lib/api";

type AuthState = {
  user: AuthResponse["user"] | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
  setSession: (session: AuthResponse | null) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);
const STORAGE_KEY = "kifan-auth";

function readSession(): AuthResponse | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (typeof value?.accessToken === "string" && value.accessToken &&
        typeof value.refreshToken === "string" && value.refreshToken) return value;
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // A private browsing context may disallow storage.
  }
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setCurrent] = useState<AuthResponse | null>(null);
  const current = useRef<AuthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const setSession = useCallback((next: AuthResponse | null) => {
    current.current = next;
    setCurrent(next);
    setLoading(false);
    setError(null);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Continue with the in-memory session.
    }
  }, []);

  useEffect(() => {
    let active = true;
    let pending: Promise<string | null> | undefined;

    function renew(token: string): Promise<string | null> {
      const previous = current.current;
      if (!previous || previous.accessToken !== token) return Promise.resolve(null);
      if (!pending) {
        pending = api.refresh(previous.refreshToken).then((next) => {
          if (!active || current.current !== previous) return null;
          setSession(next);
          return next.accessToken;
        }).catch((failure) => {
          if (active && current.current === previous && failure instanceof ApiError && failure.status === 401) {
            setSession(null);
          }
          throw failure;
        }).finally(() => { pending = undefined; });
      }
      return pending;
    }

    async function hydrate() {
      if (!active) return;
      const stored = readSession();
      current.current = stored;
      if (!stored) {
        setCurrent(null);
        setError(null);
        setLoading(false);
        return;
      }
      try {
        const user = await api.me(stored.accessToken).catch(async (failure) => {
          if (!(failure instanceof ApiError) || failure.status !== 401) throw failure;
          if (active && current.current === stored) await renew(stored.accessToken);
          return null;
        });
        if (user && active && current.current === stored) {
          current.current = { ...stored, user };
          setCurrent(current.current);
          setLoading(false);
          setError(null);
        }
      } catch {
        if (active && current.current === stored) {
          setCurrent(null);
          setError("بررسی حساب ممکن نشد. اتصال به سرور رو بررسی کن.");
        }
      } finally {
        if (active && current.current === stored) setLoading(false);
      }
    }

    const unsubscribe = onUnauthorized(renew);
    function sync(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) {
        setLoading(true);
        setCurrent(null);
        void hydrate();
      }
    }
    window.addEventListener("storage", sync);
    queueMicrotask(hydrate);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("storage", sync);
    };
  }, [setSession]);

  function logout() {
    const refresh = current.current?.refreshToken;
    setSession(null);
    if (refresh) void api.logout(refresh).catch(() => undefined);
  }

  return (
    <AuthContext.Provider value={{
      user: session?.user ?? null,
      accessToken: session?.accessToken ?? null,
      refreshToken: session?.refreshToken ?? null,
      loading, error, setSession, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("AuthProvider پیدا نشد");
  return context;
}
