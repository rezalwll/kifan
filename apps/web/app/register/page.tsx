 "use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.fullName.trim().length < 3 || form.password.length < 8) {
      setError("نام باید حداقل ۳ و رمز عبور حداقل ۸ نویسه داشته باشه.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("تکرار رمز عبور با رمز اصلی یکسان نیست");
      return;
    }

    setPending(true);
    setError("");

    try {
      const session = await api.register({
        fullName: form.fullName.trim(),
        email: form.email,
        password: form.password,
        preferredCurrency: "TOMAN",
      });
      setSession(session);
      router.push("/dashboard");
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "ثبت‌نام انجام نشد",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="safe-pt safe-pb flex min-h-screen items-center justify-center px-4 py-8">
      <section className="glass w-full max-w-xl rounded-[2rem] p-6 sm:p-8">
        <div className="mb-8 flex items-center gap-4">
          <Image
            src="/brand/kifan-192.png"
            preload
            alt="لوگوی کیفان"
            width={56}
            height={56}
            className="rounded-2xl"
          />
          <div>
            <p className="text-sm text-[var(--muted)]">ایجاد حساب جدید</p>
            <h1 className="text-2xl font-black">شروع با کیفان</h1>
          </div>
        </div>

        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="register-name">
            نام و نام خانوادگی
          </label>
          <input
            id="register-name"
            className="rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none sm:col-span-2"
            placeholder="نام و نام خانوادگی"
            autoComplete="name"
            required
            value={form.fullName}
            onChange={(event) =>
              setForm((current) => ({ ...current, fullName: event.target.value }))
            }
          />
          <label className="sr-only" htmlFor="register-email">
            ایمیل
          </label>
          <input
            id="register-email"
            className="rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none sm:col-span-2"
            placeholder="ایمیل"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
          />
          <label className="sr-only" htmlFor="register-password">
            رمز عبور
          </label>
          <input
            id="register-password"
            className="rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
            placeholder="رمز عبور"
            type="password"
            autoComplete="new-password"
            required
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({ ...current, password: event.target.value }))
            }
          />
          <label className="sr-only" htmlFor="register-password-confirmation">
            تکرار رمز عبور
          </label>
          <input
            id="register-password-confirmation"
            className="rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
            placeholder="تکرار رمز عبور"
            type="password"
            autoComplete="new-password"
            required
            value={form.confirmPassword}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                confirmPassword: event.target.value,
              }))
            }
          />
          {error ? (
            <p className="sm:col-span-2 text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white disabled:opacity-60 sm:col-span-2"
          >
            {pending ? "در حال ساخت حساب..." : "ساخت حساب"}
          </button>
        </form>
      </section>
    </main>
  );
}
