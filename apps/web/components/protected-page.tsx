"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { FormNotice } from "./form-notice";
import { useAuth } from "./auth-provider";
import { LoadingIndicator } from "./loading-indicator";
import { supportDestination } from "@/lib/support";

export function ProtectedPage({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { accessToken, loading, error, logout } = useAuth();

  useEffect(() => {
    if (!loading && !accessToken && !error) {
      const next = supportDestination(pathname);
      router.replace(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
    }
  }, [accessToken, loading, error, pathname, router]);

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
    return <main><LoadingIndicator label="در حال آماده‌سازی حساب" /></main>;
  }

  return <>{children}</>;
}
