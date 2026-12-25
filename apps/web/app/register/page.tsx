"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormNotice } from "../../components/form-notice";
import { FieldNotice, ValidatedForm } from "../../components/validated-form";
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
      <section className="glass motion-enter w-full max-w-xl rounded-[2rem] p-6 sm:p-8">
        <div className="mb-8 flex items-center gap-4">
          <Image
            src="/brand/pooliva-192.png"
            preload
            alt="لوگوی پولیوا"
            width={56}
            height={56}
            className="rounded-2xl"
          />
          <div>
            <p className="text-sm text-[var(--muted)]">ایجاد حساب جدید</p>
            <h1 className="text-2xl font-black">شروع با پولیوا</h1>
          </div>
        </div>

        <ValidatedForm className="grid gap-4 sm:grid-cols-2" onChange={() => { if (error) setError(""); }} onSubmit={handleSubmit}
          validate={(element) => {
            const name = element.elements.namedItem("register-name");
            if (name instanceof HTMLInputElement && !form.fullName.trim()) {
              return { field: name, message: "نام و نام خانوادگی را وارد کن" };
            }
            const confirmation = element.elements.namedItem("register-password-confirmation");
            if (confirmation instanceof HTMLInputElement && form.password !== form.confirmPassword) {
              return { field: confirmation, message: "تکرار رمز عبور با رمز اصلی یکسان نیست" };
            }
            return null;
          }}>
          <label className="sr-only" htmlFor="register-name">
            نام و نام خانوادگی
          </label>
          <input
            id="register-name"
            data-inline-warning="true"
            className="rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none sm:col-span-2"
            placeholder="نام و نام خانوادگی"
            autoComplete="name"
            required
            value={form.fullName}
            onChange={(event) =>
              setForm((current) => ({ ...current, fullName: event.target.value }))
            }
          />
          <FieldNotice fieldId="register-name" className="sm:col-span-2" />
          <label className="sr-only" htmlFor="register-email">
            ایمیل
          </label>
          <input
            id="register-email"
            data-inline-warning="true"
            className="rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none sm:col-span-2 text-right"
            placeholder="ایمیل"
            type="email"
            dir="ltr"
            autoComplete="email"
            required
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
          />
          <FieldNotice fieldId="register-email" className="sm:col-span-2" />
          <label className="sr-only" htmlFor="register-password">
            رمز عبور
          </label>
          <input
            id="register-password"
            data-inline-warning="true"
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
          <FieldNotice fieldId="register-password" className="sm:col-span-2" />
          <label className="sr-only" htmlFor="register-password-confirmation">
            تکرار رمز عبور
          </label>
          <input
            id="register-password-confirmation"
            data-inline-warning="true"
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
          <FieldNotice fieldId="register-password-confirmation" className="sm:col-span-2" />
          {error ? (
            <FormNotice className="sm:col-span-2">{error}</FormNotice>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white disabled:opacity-60 sm:col-span-2"
          >
            {pending ? "در حال ساخت حساب..." : "ساخت حساب"}
          </button>
        </ValidatedForm>
      </section>
    </main>
  );
}
