import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { Overview } from "../../components/overview";

export default function DashboardPage() {
  return (
    <ProtectedPage>
      <AppShell title="داشبورد">
        <Overview dashboard />
      </AppShell>
    </ProtectedPage>
  );
}
