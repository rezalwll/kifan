import { SupportThread } from "@/components/support-panel";

export default async function AdminTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SupportThread key={id} id={id} admin />;
}
