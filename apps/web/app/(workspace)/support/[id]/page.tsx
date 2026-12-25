import { SupportThread } from "@/components/support-panel";

export const metadata = { title: "گفت‌وگوی پشتیبانی | پولیوا" };

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SupportThread key={id} id={id} />;
}
