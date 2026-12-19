"use client";

import { createContext, useContext, useId, useLayoutEffect, useState, type ComponentPropsWithoutRef } from "react";
import { FormNotice } from "./form-notice";
import styles from "./form-notice.module.css";

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Issue = { field: Control; message: string };

type FormProps = ComponentPropsWithoutRef<"form"> & {
  validate?: (form: HTMLFormElement) => Issue | null;
};

const ValidationContext = createContext<{
  issue: (Issue & { noticeId: string }) | null;
  clearFieldWarning: (field: Control | null) => void;
} | null>(null);

function fieldName(field: Control) {
  const label = field.labels?.[0];
  const text = label && Array.from(label.childNodes)
    .filter((node) => node.nodeType === Node.TEXT_NODE || node instanceof HTMLSpanElement)
    .map((node) => node.textContent).join("").trim();
  const name = field.getAttribute("aria-label") || text;
  return name?.replace(/\s*\([^)]*\)$/, "");
}

function validationMessage(field: Control) {
  const { validity } = field;
  if (validity.valueMissing) {
    const name = fieldName(field);
    const action = field instanceof HTMLSelectElement ? "انتخاب کن" : "وارد کن";
    return name ? `${name} را ${action}.` : "این فیلد را کامل کن.";
  }
  if (field instanceof HTMLInputElement && field.type === "email" && validity.typeMismatch) {
    return "ایمیل را با قالب درست وارد کن.";
  }
  if (validity.customError) return field.validationMessage;
  if (validity.badInput || validity.stepMismatch || validity.rangeOverflow || validity.rangeUnderflow) {
    return "مقدار واردشده معتبر نیست.";
  }
  return "قالب این فیلد را بررسی کن.";
}

function firstInvalid(form: HTMLFormElement): Issue | null {
  for (const element of Array.from(form.elements)) {
    if (
      (element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement) &&
      element.willValidate && !element.validity.valid
    ) {
      return { field: element, message: validationMessage(element) };
    }
  }
  return null;
}

export function ValidatedForm({ children, className, validate, onSubmit, onInput, ...props }: FormProps) {
  const [issue, setIssue] = useState<Issue | null>(null);
  const noticeId = useId();
  const inline = !!issue?.field.dataset.inlineWarning;

  useLayoutEffect(() => {
    if (!issue) return;
    const { field } = issue;
    const previousDescription = field.getAttribute("aria-describedby");
    const previousInvalid = field.getAttribute("aria-invalid");
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", previousDescription ? previousDescription + " " + noticeId : noticeId);
    field.focus();
    return () => {
      if (previousInvalid === null) field.removeAttribute("aria-invalid");
      else field.setAttribute("aria-invalid", previousInvalid);
      if (previousDescription === null) field.removeAttribute("aria-describedby");
      else field.setAttribute("aria-describedby", previousDescription);
    };
  }, [issue, noticeId]);

  return (
    <ValidationContext.Provider value={{
      issue: issue ? { ...issue, noticeId } : null,
      clearFieldWarning: (field) => setIssue((current) => current?.field === field ? null : current),
    }}>
      <form {...props} noValidate className={className ? styles.form + " " + className : styles.form}
        onInput={(event) => {
          if (event.target === issue?.field) setIssue(null);
          onInput?.(event);
        }}
        onSubmit={(event) => {
          const invalid = firstInvalid(event.currentTarget) ?? validate?.(event.currentTarget) ?? null;
          setIssue(invalid);
          if (invalid) {
            event.preventDefault();
            return;
          }
          onSubmit?.(event);
        }}>
        {issue && !inline && <FormNotice id={noticeId}>{issue.message}</FormNotice>}
        {children}
      </form>
    </ValidationContext.Provider>
  );
}

export function useClearFieldWarning() {
  return useContext(ValidationContext)?.clearFieldWarning;
}

export function FieldNotice({ fieldId, className }: { fieldId: string; className?: string }) {
  const issue = useContext(ValidationContext)?.issue;
  if (!issue || issue.field.id !== fieldId) return null;
  return (
    <FormNotice id={issue.noticeId} className={className ? styles.fieldNotice + " " + className : styles.fieldNotice}>
      {issue.message}
    </FormNotice>
  );
}
