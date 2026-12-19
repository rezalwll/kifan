"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FormNotice } from "./form-notice";
import { useAuth } from "./auth-provider";

export function ProtectedPage({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { accessToken, loading, error, logout } = useAuth();

  useEffect(() => {
    if (!loading && !accessToken && !error) {
      router.replace("/login");
    }
  }, [accessToken, loading, error, router]);

  if (error) {
    return (
      <main className="m-auto p-6 text-center">
        <FormNotice>{error}</FormNotice>
        <button className="m-4 underline" onClick={() => location.reload()}>تلاش دوباره</button>
        <button className="m-4 underline" onClick={logout}>خروج</button>
      </main>
    );
  }

  if (loading || !accessToken) {
    return (
      <main className="safe-pt safe-pb flex min-h-screen items-center justify-center px-4">
        <div className="glass rounded-3xl px-6 py-5 text-center">
          در حال آماده‌سازی حساب شما...
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
