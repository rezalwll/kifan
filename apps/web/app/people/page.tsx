"use client";

import { useCallback, useState } from "react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { api } from "../../lib/api";

export default function PeoplePage() {
  const { accessToken } = useAuth();
  const [people, setPeople] = useState<Array<Record<string, unknown>>>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    setPeople(await api.people(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="افراد">
        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <DataForm load={refresh} save={async () => {
              if (!accessToken) return;
              await api.createPerson(accessToken, { name, phone });
              setName("");
              setPhone("");
            }}
          >
            <h2 className="text-xl font-black">افزودن فرد</h2>
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="نام" placeholder="نام" required value={name} onChange={(event) => setName(event.target.value)} />
            <input className="w-full rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 outline-none" aria-label="شماره تماس" placeholder="شماره تماس" value={phone} onChange={(event) => setPhone(event.target.value)} />
            <button className="w-full rounded-2xl bg-[var(--brand)] px-4 py-3 font-bold text-white">ثبت فرد</button>
          </DataForm>
          <div className="grid gap-4">
            {people.map((person) => (
              <article key={String(person.id)} className="glass rounded-[1.75rem] p-5">
                <h3 className="text-xl font-bold">{String(person.name)}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">{String(person.phone ?? "بدون شماره تماس")}</p>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    </ProtectedPage>
  );
}
