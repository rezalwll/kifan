import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { Overview } from "../../components/overview";

export default function ReportsPage() {
  return (
    <ProtectedPage>
      <AppShell title="گزارش‌ها">
        <Overview />
      </AppShell>
    </ProtectedPage>
  );
}
