import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { ProtectedPage } from "@/components/protected-page";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedPage>
      <AppShell>{children}</AppShell>
    </ProtectedPage>
  );
}
