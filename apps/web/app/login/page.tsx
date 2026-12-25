"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormNotice } from "../../components/form-notice";
import { FieldNotice, ValidatedForm } from "../../components/validated-form";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";
import { supportDestination } from "@/lib/support";

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");

    try {
      const session = await api.login({ email, password });
      setSession(session);
      router.push(supportDestination(new URLSearchParams(location.search).get("next")) ?? "/dashboard");
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "ورود انجام نشد",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="safe-pt safe-pb flex min-h-screen items-center justify-center px-4 py-8">
      <section className="glass motion-enter w-full max-w-md rounded-[2rem] p-6 sm:p-8">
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
            <p className="text-sm text-[var(--muted)]">ورود به حساب</p>
            <h1 className="text-2xl font-black">پولیوا</h1>
          </div>
        </div>

        <ValidatedForm className="space-y-4" onChange={() => { if (error) setError(""); }} onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="login-email">
            ایمیل
          </label>
          <input
            id="login-email"
            data-inline-warning="true"
            className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none text-right"
            placeholder="ایمیل"
            type="email"
            dir="ltr"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <FieldNotice fieldId="login-email" />
          <label className="sr-only" htmlFor="login-password">
            رمز عبور
          </label>
          <input
            id="login-password"
            data-inline-warning="true"
            className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
            placeholder="رمز عبور"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <FieldNotice fieldId="login-password" />
          {error ? (
            <FormNotice>{error}</FormNotice>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white disabled:opacity-60"
          >
            {pending ? "در حال ورود..." : "ورود"}
          </button>
        </ValidatedForm>
      </section>
    </main>
  );
}
