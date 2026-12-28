import styles from './missing.module.css';

import Link from 'next/link';
import { ArrowLeft, Sparkle, ReceiptText } from 'lucide-react';
export const metadata = { title: 'صفحه پیدا نشد | پولیوا' };
export default function NotFound() {
  return (
    <main data-missing="" className={styles.scene}>
      <div className={styles.art} aria-hidden="true">
        <div className={styles.slip}>
          <ReceiptText size={32} />
          <b>۴۰۴</b>
          <i />
          <i />
          <i />
        </div>
        <Sparkle />
        <Sparkle />
        <Sparkle />
      </div>
      <section>
        <span>خطای ۴۰۴</span>
        <h1>
          این صفحه توی <strong>دفتر حساب</strong> نیست
        </h1>
        <p>شاید آدرس رو اشتباه وارد کردی یا صفحه جابه‌جا شده.</p>
        <div className={styles.links}>
          <Link href="/">
            خانهٔ پولیوا <ArrowLeft size={18} />
          </Link>
          <Link href="/dashboard">داشبورد من</Link>
        </div>
      </section>
    </main>
  );
}
