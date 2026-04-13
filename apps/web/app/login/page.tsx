 "use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";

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
      router.push("/dashboard");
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
      <section className="glass w-full max-w-md rounded-[2rem] p-6 sm:p-8">
        <div className="mb-8 flex items-center gap-4">
          <Image
            src="/brand/keyfan-wallet.png"
            preload
            alt="لوگوی کیفان"
            width={56}
            height={56}
            className="rounded-2xl"
          />
          <div>
            <p className="text-sm text-[var(--muted)]">ورود به حساب</p>
            <h1 className="text-2xl font-black">کیفان</h1>
          </div>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="login-email">
            ایمیل
          </label>
          <input
            id="login-email"
            className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
            placeholder="ایمیل"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label className="sr-only" htmlFor="login-password">
            رمز عبور
          </label>
          <input
            id="login-password"
            className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none"
            placeholder="رمز عبور"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {error ? (
            <p className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white disabled:opacity-60"
          >
            {pending ? "در حال ورود..." : "ورود"}
          </button>
        </form>
      </section>
    </main>
  );
}
