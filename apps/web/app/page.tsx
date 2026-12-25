import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteName, siteUrl } from "@/lib/site";
import { Example } from "./example";
import { HomeScrollControl } from "./home-scroll-control";
import styles from "./page.module.css";

const title = "پولیوا | مدیریت مالی شخصی و ثبت هزینه و درآمد";
const description = "پولیوا اپ فارسی مدیریت مالی شخصی برای ثبت هزینه و درآمد، مدیریت حساب‌ها، چک و اقساط، مشاهده گزارش‌های مالی و برنامه‌ریزی برای پس‌انداز";
const socialImage = {
  url: "/brand/pooliva-share.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "پولیوا، اپ فارسی مدیریت مالی شخصی",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: siteUrl },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  openGraph: {
    type: "website",
    siteName,
    locale: "fa_IR",
    url: siteUrl,
    title,
    description,
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [socialImage],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}#website`,
      name: siteName,
      alternateName: "Pooliva",
      url: siteUrl,
      inLanguage: "fa",
    },
    {
      "@type": "WebApplication",
      "@id": `${siteUrl}#app`,
      name: siteName,
      url: siteUrl,
      description,
      applicationCategory: "FinanceApplication",
      image: new URL(socialImage.url, siteUrl).href,
      inLanguage: "fa",
    },
  ],
};

const features = [
  {
    icon: "receipt",
    title: "ثبت هزینه و درآمد",
    text: "خریدهای روزانه و درآمد ماهانه‌ت رو ثبت و دسته‌بندی کن",
  },
  {
    icon: "chart",
    title: "گزارش‌های مالی",
    text: "درآمد و هزینه‌هات رو کنار هم ببین و بفهم چقدر از پولت باقی مونده",
  },
  {
    icon: "calendar",
    title: "مدیریت چک و اقساط",
    text: "مبلغ اقساط وام و سررسید چک‌هات رو یک‌جا نگه دار",
  },
  {
    icon: "target",
    title: "هدف‌گذاری مالی",
    text: "برای خرید یا سفر بعدی‌ت، مبلغ پس‌انداز مورد نیاز رو مشخص کن",
  },
];

const questions = [
  [
    "می‌تونم چند حساب رو هم‌زمان مدیریت کنم؟",
    "بله، در بخش «حساب‌ها» برای هر حساب بانکی یا کیف پول نقدی یک حساب جدا بساز، موقع ثبت تراکنش، حساب مربوط به اون رو انتخاب کن",
  ],
  [
    "می‌تونم ارزش دارایی‌هام رو هم ثبت کنم؟",
    "بله، در بخش «دارایی‌ها» نام، تعداد و قیمت هر واحد رو وارد کن تا پولیوا ارزش کل اون دارایی رو حساب کنه",
  ],
  [
    "برای ثبت طلب و بدهی از کجا شروع کنم؟",
    "اول نام شخص رو در بخش «افراد» اضافه کن، بعد در بخش «بدهی و طلب» مبلغ رو به نام همون شخص ثبت کن",
  ],
];

function WalletIcon() {
  return (
    <svg width="38" height="38" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <path d="M5 18V13Q5 10 8 9L29 2Q33 1 34 5L36 16" fill="#13b581" />
      <path d="M7 16 32 7Q35 6 36 10L37 15Z" fill="#b5f5db" />
      <rect x="3" y="12" width="38" height="29" rx="8" fill="#006451" />
      <path d="m9 30 6-5 4 3 6-7m-5 0h5v5" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="30" y="21" width="13" height="11" rx="4" fill="#0aa376" />
      <circle cx="35" cy="26.5" r="2" fill="#ffda74" />
    </svg>
  );
}

function Brand() {
  return (
    <a className={styles.brand} href="#home">
      <WalletIcon />
      پولیوا
    </a>
  );
}

function WalletArtwork() {
  return (
    <div className={styles.art} aria-hidden="true">
      <svg className={styles.orbit} viewBox="0 0 600 500" fill="none">
        <ellipse cx="296" cy="251" rx="291" ry="159" transform="rotate(-27 296 251)" stroke="#59bfa1" strokeOpacity=".56" strokeDasharray="5 7" strokeLinecap="round" />
        <path fill="#09ac7a" d="M536 82q3 17 17 19-14 3-17 19-3-16-17-19 14-2 17-19Z" />
        <path fill="#fabc47" d="M261 19q2 13 13 15-11 2-13 15-2-13-13-15 11-2 13-15ZM433 435q2 12 12 14-10 2-12 14-2-12-12-14 10-2 12-14Z"/>
        <path fill="#1ac897" d="M62 248q2 14 14 16-12 2-14 16-2-14-14-16 12-2 14-16Z"/>
        <circle cx="185" cy="440" r="5" fill="#46cfaa" />
        <circle cx="545" cy="202" r="5" fill="#f8cb61" />
      </svg>
      <Image
        className={styles.wallet}
        src="/landing/wallet.webp"
        width={920}
        height={920}
        sizes="(max-width: 488px) 58vw, (max-width: 740px) 281px, (max-width: 1100px) 32vw, 367px"
        alt=""
        preload
      />
      <div className={styles.balance}>
        <div>موجودی کل<strong>۴۸٬۶۰۰٬۰۰۰ <small>تومان</small></strong></div>
        <svg width="74" height="42" viewBox="0 0 74 42" fill="none">
          <defs>
            <linearGradient id="fade" x2="0" y2="1">
              <stop stopColor="#15c98d" stopOpacity=".4"/>
              <stop offset="1" stopColor="#15c98d" stopOpacity="0"/>
            </linearGradient>
            <path id="trend" d="M2 32 Q6 32 11 26 T21 25 T30 24 L38 15 Q41 12 46 16 T55 16 L68 5"/>
          </defs>
          <path d="M2 32 Q6 32 11 26 T21 25 T30 24 L38 15 Q41 12 46 16 T55 16 L68 5 V42H2Z" fill="url(#fade)" />
          <use href="#trend" stroke="#06ad79" strokeWidth="3" strokeLinecap="round" />
          <circle cx="68" cy="5" r="4" fill="#06ad79"/>
        </svg>
      </div>
      <div className={styles.expense}>
        <span>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 7h14l1.5 12q0 2-2 2h-13q-2 0-2-2L5 7Z" />
            <path d="M9 10V6a3 3 0 0 1 6 0v4" />
          </svg>
        </span>
        <div>خرید روزانه<strong>۳۵۰٬۰۰۰ <small>تومان</small></strong></div>
      </div>
    </div>
  );
}

function InstallGuide() {
  return (
    <section className={styles.container} id="install">
      <div className={styles.install}>
        <div>
          <h2>پولیوا روی گوشی تو</h2>
          <p>پولیوا رو به صفحه اصلی گوشی اضافه کن تا با یک لمس باز بشه</p>
          <div className={styles.platform}>
            <h3>اندروید</h3>
            <p>در کروم، منوی سه‌نقطه رو باز کن و «افزودن به صفحه اصلی» رو بزن</p>
          </div>
          <div className={styles.platform}>
            <h3>آیفون</h3>
            <p>در سافاری، منوی اشتراک‌گذاری رو باز کن و «افزودن به صفحه اصلی» رو بزن</p>
          </div>
        </div>
        <div className={styles.phone} aria-hidden="true">
          <div className={styles.screen}>
            <span>۹:۴۱</span>
            <div className={styles.appIcon}><WalletIcon /></div>
            پولیوا
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.columns}>
          <div>
            <Brand />
            <p>همراه فارسی مدیریت مالی شخصی، از ثبت خریدهای روزانه تا برنامه‌ریزی برای پس‌انداز</p>
            <address className={styles.footerContact}>
              <strong>اطلاعات تماس</strong>
              <span>تهران، عباس‌آباد، کوچه نیل‌سرو، پلاک ۴۸، واحد ۶</span>
              <span>تلفن <bdi dir="ltr">۰۲۱‑۰۷۴۱‑۳۸۶۲</bdi></span>
            </address>
          </div>
          <nav aria-label="آشنایی با پولیوا">
            <h2>آشنایی با پولیوا</h2>
            <a href="#features">امکانات پولیوا</a>
            <a href="#how">نحوه استفاده</a>
            <a href="#faq">سوالات متداول</a>
          </nav>
          <nav aria-label="دسترسی به پولیوا">
            <h2>دسترسی سریع</h2>
            <Link href="/register">ساخت حساب</Link>
            <Link href="/login">ورود به پولیوا</Link>
            <Link href="/support">پشتیبانی</Link>
            <a href="#install">نصب روی گوشی</a>
          </nav>
        </div>
        <div className={styles.credits}>
          <div className={styles.rycodeCredit}>
            طراحی و توسعه توسط{" "}
            <a href="https://rycode.ir/" target="_blank" rel="noopener noreferrer">
              <strong><span>رای</span>کد | <bdi dir="ltr" lang="en"><span>RY</span>CODE</bdi></strong>
            </a>
          </div>
          <small>© تمامی حقوق برای پولیوا محفوظ است</small>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <div className={styles.page} id="home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <header className={styles.header}>
        <div className={styles.container}>
          <Brand />
          <nav aria-label="منوی اصلی">
            <a href="#home">خانه</a>
            <a href="#features">امکانات پولیوا</a>
            <a href="#how">نحوه استفاده</a>
            <a href="#faq">سوالات متداول</a>
            <a href="#install">نصب روی گوشی</a>
          </nav>
          <div className={styles.auth}>
            <Link href="/login">ورود به حساب</Link>
            <Link href="/register" className={styles.primary}>ثبت‌نام</Link>
          </div>
        </div>
      </header>
      <main>
        <section className={styles.hero}>
          <div className={styles.container}>
            <div className={styles.intro}>
              <span className={styles.label}>
                <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M10 3Q11 12 20 13Q11 14 10 23Q9 14 0 13Q9 12 10 3M19 0Q19.5 5 24 5Q19.5 6 19 11Q18 6 14 5Q18.5 5 19 0" />
                </svg>
                مدیریت مالی شخصی
              </span>
              <h1>
                دخل و خرجت رو<br />
                بسپار به <span>پولیوا</span>
              </h1>
              <p>با پولیوا، هزینه و درآمدت رو ثبت کن، گزارش مالی‌ات رو ببین، سررسید قسط‌هات رو پیگیری کن و برای پس‌انداز هدف بذار</p>
              <div className={styles.actions}>
                <Link href="/register" className={styles.primary}>
                  شروع با پولیوا
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 12H4m7-7-7 7 7 7" />
                  </svg>
                </Link>
                <a className={styles.secondary} href="#how">
                  چطور کار می‌کنه؟
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="m8.5 11 3.5 3.5 3.5-3.5" />
                  </svg>
                </a>
              </div>
            </div>
            <WalletArtwork />
          </div>
        </section>

        <section className={styles.container} id="features">
          <h2 className={styles.title}>امکانات <span>پولیوا</span></h2>
          <div className={styles.features}>
            {features.map(({ icon, title, text }) => (
              <article key={icon} className={styles[icon]}>
                <Image src={`/landing/${icon}.webp`} width={70} height={70} alt="" unoptimized />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.container} id="how">
          <div className={styles.guide}>
            <div>
              <h2>پولیوا چطور کار می‌کنه؟</h2>
              <ol>
                <li>یک حساب بساز و موجودی اولیه رو وارد کن</li>
                <li>مبلغ خرید یا درآمدت رو ثبت کن</li>
                <li>موجودی جدید رو توی حساب ببین</li>
              </ol>
            </div>
            <Example />
          </div>
        </section>

        <section className={styles.faq} id="faq">
          <h2 className={styles.title}>سوالات <span>متداول</span></h2>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
        <InstallGuide />
      </main>
      <Footer />
      <HomeScrollControl />
    </div>
  );
}
