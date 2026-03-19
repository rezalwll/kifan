import Image from "next/image";

const features = [
  "ثبت سریع هزینه و درآمد",
  "گزارش‌های کامل و حرفه‌ای",
  "مدیریت وام و اقساط",
  "طلب و بدهی افراد",
  "چک‌ها و سررسیدها",
  "دارایی‌ها و ارزش خالص",
  "بودجه‌بندی ماهانه",
  "نصب روی موبایل به‌صورت PWA",
];

const stats = [
  { label: "مدیریت روزانه", value: "۲۴/۷" },
  { label: "فرم‌های سریع", value: "کمتر از ۱۰ ثانیه" },
  { label: "چیدمان", value: "RTL و موبایل‌محور" },
];

export default function Home() {
  return (
    <main className="safe-pt safe-pb mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
      <section className="glass overflow-hidden rounded-[2rem] p-6 sm:p-8 lg:p-10">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <Image
                src="/brand/keyfan-wallet.png"
                preload
                alt="لوگوی کیفان"
                width={72}
                height={72}
                className="rounded-3xl"
              />
              <div>
                <p className="text-sm text-[var(--muted)]">مدیریت مالی شخصی فارسی</p>
                <h1 className="text-3xl font-black sm:text-4xl">کیفان</h1>
              </div>
            </div>

            <div className="space-y-4">
              <span className="inline-flex rounded-full border border-[var(--line)] bg-white/60 px-4 py-2 text-sm text-[var(--brand)]">
                PWA امن، فارسی و موبایل‌محور
              </span>
              <h2 className="max-w-2xl text-4xl leading-tight font-black sm:text-5xl">
                مدیریت مالی شخصی، ساده‌تر و هوشمندتر
              </h2>
              <p className="max-w-2xl text-lg leading-8 text-[var(--muted)]">
                کیفان کمک می‌کند هزینه‌ها، بودجه، وام‌ها، چک‌ها، بدهی‌ها و دارایی‌هایت را در
                یک اپ فارسی و موبایل‌محور مدیریت کنی.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href="/register"
                className="rounded-2xl bg-[var(--brand)] px-6 py-4 text-center text-base font-bold text-white transition hover:opacity-90"
              >
                شروع مدیریت مالی
              </a>
              <a
                href="/login"
                className="rounded-2xl border border-[var(--line)] bg-white/70 px-6 py-4 text-center text-base font-bold text-[var(--foreground)]"
              >
                ورود به حساب
              </a>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {stats.map((item) => (
                <div key={item.label} className="rounded-2xl border border-[var(--line)] bg-white/60 p-4">
                  <p className="text-sm text-[var(--muted)]">{item.label}</p>
                  <p className="mt-2 text-xl font-extrabold">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 rounded-[2rem] bg-[linear-gradient(160deg,#0b5d4b_0%,#08352d_100%)] p-5 text-white">
            <div className="rounded-[1.5rem] bg-white/10 p-5">
              <p className="text-sm text-emerald-100">نمای کلی امروز</p>
              <p className="mt-3 text-3xl font-black">موجودی کل: ۴۸٬۶۰۰٬۰۰۰ تومان</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-sm text-emerald-100">هزینه این ماه</p>
                  <p className="mt-2 text-xl font-bold">۱۲٬۴۰۰٬۰۰۰</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-sm text-emerald-100">مانده بودجه</p>
                  <p className="mt-2 text-xl font-bold text-[#f3d68a]">۵٬۸۰۰٬۰۰۰</p>
                </div>
              </div>
            </div>
            <div className="grid gap-3">
              {features.slice(0, 4).map((feature) => (
                <div
                  key={feature}
                  className="rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-sm"
                >
                  {feature}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {features.map((feature) => (
          <article key={feature} className="glass rounded-[1.75rem] p-5">
            <p className="text-sm text-[var(--brand)]">قابلیت کلیدی</p>
            <h3 className="mt-3 text-xl font-bold">{feature}</h3>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              تجربه‌ای روان، فارسی و مناسب موبایل برای ثبت سریع و تحلیل دقیق داده‌های مالی.
            </p>
          </article>
        ))}
      </section>
    </main>
  );
}
