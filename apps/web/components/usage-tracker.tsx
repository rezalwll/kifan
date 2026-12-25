"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { API_URL } from "@/lib/api";
import { useAuth } from "./auth-provider";

function record(token: string, event: { type: "view"; path: string } | { type: "heartbeat" }) {
  void fetch(`${API_URL}/analytics/usage`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(event),
    keepalive: true,
  }).catch(() => undefined);
}

export function UsageTracker() {
  const { accessToken, user } = useAuth();
  const path = usePathname();
  const lastView = useRef("");
  const userId = user?.id;

  useEffect(() => {
    if (!accessToken || !userId || !path) return;
    const view = `${userId}:${path}`;
    if (lastView.current === view) return;
    lastView.current = view;
    const route = path.replace(/^(\/(?:admin\/)?support)\/[^/]+$/, "$1/:id");
    record(accessToken, { type: "view", path: route });
  }, [accessToken, path, userId]);

  useEffect(() => {
    if (!accessToken) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible" && document.hasFocus()) {
        record(accessToken, { type: "heartbeat" });
      }
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [accessToken]);

  return null;
}
