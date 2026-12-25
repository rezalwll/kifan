import type { ReactNode } from "react";
import { AdminPanel } from "@/components/admin-panel";

export const metadata = { title: "مدیریت | پولیوا" };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminPanel>{children}</AdminPanel>;
}
