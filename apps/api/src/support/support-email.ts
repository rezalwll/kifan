import { Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';

const logger = new Logger('SupportEmail');

export async function notifySupportReply(ticket: {
  id: string;
  user: { email: string };
}) {
  if (process.env.EMAIL_ENABLED !== 'true') return;

  const { GMAIL_USER, GMAIL_APP_PASSWORD, MAIL_FROM, WEB_URL } = process.env;
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD || !WEB_URL) {
    logger.warn(
      'Support email requires GMAIL_USER, GMAIL_APP_PASSWORD and WEB_URL',
    );
    return;
  }

  try {
    const url = new URL(`/support/${encodeURIComponent(ticket.id)}`, WEB_URL);
    const transport = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 10_000,
    });
    await transport.sendMail({
      from: MAIL_FROM || GMAIL_USER,
      to: ticket.user.email,
      subject: 'پاسخ جدید پشتیبانی پولیوا',
      text: `به درخواستت پاسخ دادیم\n\nمشاهده پاسخ و ادامه گفت‌وگو\n${url.href}`,
    });
  } catch {
    logger.warn('Could not send support reply notification');
  }
}
