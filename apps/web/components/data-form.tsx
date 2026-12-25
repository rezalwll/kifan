"use client";

import { createContext, useContext, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";

import { FormNotice } from "./form-notice";
import { LoadingIndicator } from "./loading-indicator";
import { ValidatedForm } from "./validated-form";

export const DataFormLoadErrorContext = createContext<((failed: boolean) => void) | null>(null);

type Props = {
  load: () => Promise<void>;
  save: () => Promise<void>;
  validate?: ComponentProps<typeof ValidatedForm>["validate"];
  children: ReactNode;
};

export function DataForm({ load, save, validate, children }: Props) {
  const reportLoadError = useContext(DataFormLoadErrorContext);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    queueMicrotask(async () => {
      if (!active) return;
      try {
        await load();
        if (active) {
          setLoadError(false);
          reportLoadError?.(false);
        }
      } catch {
        if (active) {
          setLoadError(true);
          reportLoadError?.(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    });
    return () => { active = false; };
  }, [load, reportLoadError, revision]);

  function reload() {
    setLoading(true);
    reportLoadError?.(false);
    setRevision((n) => n + 1);
  }

  return (
    <ValidatedForm className="glass rounded-[1.75rem] p-5" validate={validate}
      onChange={() => { if (error) setError(""); }}
      onSubmit={async (event) => {
      event.preventDefault();
      if (busy.current || loading || loadError) return;
      busy.current = true;
      setSaving(true);
      setError("");
      try {
        await save();
        reload();
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : "ثبت انجام نشد");
      } finally {
        busy.current = false;
        setSaving(false);
      }
    }}>
      <fieldset disabled={loading || saving || loadError} className="min-w-0 space-y-4">
        {children}
      </fieldset>
      {error && <FormNotice className="mt-3">{error}</FormNotice>}
      {loading || saving ? (
        <LoadingIndicator label={saving ? "در حال ثبت" : "در حال دریافت اطلاعات"} />
      ) : loadError && (
        <FormNotice className="mt-3">
          دریافت اطلاعات انجام نشد <button className="underline" type="button" onClick={reload}>تلاش دوباره</button>
        </FormNotice>
      )}
    </ValidatedForm>
  );
}
