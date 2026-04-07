"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "./auth-provider";

export function ProtectedPage({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { accessToken, loading } = useAuth();

  useEffect(() => {
    if (!loading && !accessToken) {
      router.replace("/login");
    }
  }, [accessToken, loading, router]);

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
