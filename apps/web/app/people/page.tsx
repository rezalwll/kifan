"use client";

import { useCallback, useState } from "react";
import { UserRound, Users } from "lucide-react";
import { DataForm } from "../../components/data-form";
import { AppShell } from "../../components/app-shell";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../components/auth-provider";
import { Ledger, RecordRow, SearchableList } from "../../components/ledger";
import { toAsciiDigits, toPersianDigits } from "../../lib/format";
import { api, type Person } from "../../lib/api";


export default function PeoplePage() {
  const { accessToken } = useAuth();
  const [people, setPeople] = useState<Person[]>();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");

  const refresh = useCallback(async () => {
    if (accessToken) setPeople(await api.people(accessToken));
  }, [accessToken]);

  return (
    <ProtectedPage>
      <AppShell title="افراد">
        <Ledger icon={Users} title="دفتر افراد" action="افزودن فرد" count={people?.length}
          empty="برای ثبت طلب یا بدهی، اول نام طرف حساب را اضافه کن."
          form={<DataForm load={refresh} save={async () => {
            if (!accessToken) return;
            await api.createPerson(accessToken, { name, phone: phone.trim() || undefined, note: note.trim() || undefined });
            setName("");
            setPhone("");
            setNote("");
          }}>
            <h2>افزودن فرد</h2>
            <label>نام
              <input required value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>شماره تماس (اختیاری)
              <input type="tel" dir="ltr" className="text-right" value={toPersianDigits(phone)}
                onChange={(event) => setPhone(toAsciiDigits(event.target.value))} />
            </label>
            <label>یادداشت (اختیاری)
              <input value={note} onChange={(event) => setNote(event.target.value)} />
            </label>
            <button>ثبت فرد</button>
          </DataForm>}>
          {people && <SearchableList rows={people} placeholder="جستجو در نام، شماره تماس یا یادداشت"
            search={(person) => [person.name, person.phone, person.note].join(" ")}
            render={(person) => (
              <RecordRow key={person.id} icon={UserRound} tone="blue" name={person.name}
                details={person.note} value={person.phone && <bdi dir="ltr">{toPersianDigits(person.phone)}</bdi>} />
            )} />}
        </Ledger>
      </AppShell>
    </ProtectedPage>
  );
}
