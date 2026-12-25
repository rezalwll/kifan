import { formatAmount, iranTimeZone, persianLocale } from "./format";

export const supportCategories = {
  FEEDBACK: "نظر و پیشنهاد", BUG: "گزارش مشکل", FEATURE: "درخواست قابلیت",
  QUESTION: "پرسش و راهنمایی", OTHER: "سایر موارد",
};
export const supportStatuses = {
  OPEN: "جدید", IN_PROGRESS: "در حال بررسی", WAITING_ON_USER: "منتظر پاسخ کاربر",
  RESOLVED: "حل‌شده", CLOSED: "بسته‌شده",
};
export const supportPriorities = { LOW: "کم", NORMAL: "عادی", HIGH: "زیاد", URGENT: "فوری" };

export type SupportCategory = keyof typeof supportCategories;
export type SupportStatus = keyof typeof supportStatuses;
export type SupportPriority = keyof typeof supportPriorities;
export type NewTicket = { category: SupportCategory; subject: string; message: string };
export type TicketSettings = { status: SupportStatus; priority: SupportPriority };
type Message = { id: string; body: string; isStaff: boolean; createdAt: string };
type Ticket = TicketSettings & {
  id: string; subject: string; category: SupportCategory; createdAt: string; lastMessageAt: string;
  user: { fullName: string; email: string };
};
export type TicketPreview = Ticket & { _count: { messages: number }; messages: Pick<Message, "body" | "isStaff">[] };
export type TicketThread = Ticket & { messages: Message[] };
export type PageResult<T> = { items: T[]; total: number; page: number; pageSize: number };
export type AdminUser = {
  id: string; fullName: string; email: string; isAdmin: boolean; createdAt: string; lastSeenAt: string | null;
  totalPageViews: number; totalActiveSeconds: number;
};
export type AdminOverviewData = {
  userCount: number; newUsers: number; activeUsers: number; openTickets: number; pageViews: number;
  activeSeconds: number; dailyViews: { day: string; views: number }[];
  popularRoutes: { path: string; views: number }[]; recentTickets: TicketPreview[];
};

const date = new Intl.DateTimeFormat(persianLocale, {
  dateStyle: "medium", timeStyle: "short", timeZone: iranTimeZone,
});
export const supportDate = (value: string) => date.format(new Date(value));

export function usageDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours ? `${formatAmount(hours)} ساعت و ${formatAmount(minutes % 60)} دقیقه` : `${formatAmount(minutes)} دقیقه`;
}

export function supportDestination(path: string | null) {
  return path && /^\/(?:support(?:\/[a-z\d]+)?|admin(?:\/(?:users|support(?:\/[a-z\d]+)?))?)$/i.test(path) ? path : null;
}
