"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api, type AuthResponse } from "../lib/api";

type AuthState = {
  user: AuthResponse["user"] | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  setSession: (session: AuthResponse | null) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

const STORAGE_KEY = "kifan-auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthResponse["user"] | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        if (active) setLoading(false);
        return;
      }

      try {
        const parsed = JSON.parse(raw) as {
          accessToken: string;
          refreshToken: string;
          user: AuthResponse["user"];
        };
        if (!parsed.accessToken || !parsed.refreshToken) throw new Error("invalid stored session");
        if (active) {
          setAccessToken(parsed.accessToken);
          setRefreshToken(parsed.refreshToken);
        }
        void api
          .me(parsed.accessToken)
          .then((nextUser) => { if (active) setUser(nextUser); })
          .catch(() => { window.localStorage.removeItem(STORAGE_KEY); })
          .finally(() => { if (active) setLoading(false); });
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
        if (active) setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  const setSession = (session: AuthResponse | null) => {
    if (!session) {
      setUser(null);
      setAccessToken(null);
      setRefreshToken(null);
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }

    setUser(session.user);
    setAccessToken(session.accessToken);
    setRefreshToken(session.refreshToken);
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        user: session.user,
      }),
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken,
        loading,
        setSession,
        logout: () => setSession(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("AuthProvider پیدا نشد");
  }
  return context;
}
