"use client";

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { dayNumber, formatAmount, persianLocale, toAsciiDigits, toPersianDigits } from "../lib/format";
import { addCalendarDays, parsePersianDate, persianDateInputValue, persianDateParts } from "../lib/persian-date";
import { FieldNotice, useClearFieldWarning } from "./validated-form";
import styles from "./persian-date-input.module.css";

const monthLabel = new Intl.DateTimeFormat(persianLocale, {
  month: "long", year: "numeric", timeZone: "UTC",
});
const fullLabel = new Intl.DateTimeFormat(persianLocale, {
  dateStyle: "full", timeZone: "UTC",
});
const weekdays = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const keyMoves: Record<string, number> = { ArrowRight: -1, ArrowLeft: 1, ArrowUp: -7, ArrowDown: 7 };

function todayAtUtcMidnight() {
  return new Date(dayNumber(new Date()) * 86400000);
}

function monthStart(date: Date) {
  return addCalendarDays(date, 1 - persianDateParts(date).day);
}

export function PersianDateInput({ id, value, onValueChange, required }: {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  required?: boolean;
}) {
  const clearFieldWarning = useClearFieldWarning();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dayRef = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const titleId = useId();
  const [cursor, setCursor] = useState<Date>();
  const selected = parsePersianDate(value);
  const today = cursor ? todayAtUtcMidnight() : null;
  const start = cursor && monthStart(cursor);
  const next = start && monthStart(addCalendarDays(start, 31));
  const monthLength = start && next ? Math.round((next.getTime() - start.getTime()) / 86_400_000) : 0;
  const firstColumn = start ? (start.getUTCDay() + 1) % 7 : 0;

  useLayoutEffect(() => {
    inputRef.current?.setCustomValidity(value.trim() && !parsePersianDate(value)
      ? "تاریخ شمسی معتبر وارد کن، نمونه ۱۴۰۵/۰۹/۲۸"
      : "");
  }, [value]);

  useLayoutEffect(() => {
    if (cursor && moveFocus.current) {
      moveFocus.current = false;
      dayRef.current?.focus();
    }
  }, [cursor]);

  function open() {
    moveFocus.current = true;
    setCursor(selected ?? todayAtUtcMidnight());
    dialogRef.current?.showModal();
  }

  function choose(date: Date) {
    onValueChange(persianDateInputValue(date));
    clearFieldWarning?.(inputRef.current);
    dialogRef.current?.close();
    inputRef.current?.focus();
  }

  function onDayKey(event: KeyboardEvent<HTMLButtonElement>, date: Date) {
    const shift = keyMoves[event.key];
    if (shift === undefined) return;
    event.preventDefault();
    moveFocus.current = true;
    setCursor(addCalendarDays(date, shift));
  }

  return (
    <div className={styles.field}>
      <div className={styles.control}>
        <input ref={inputRef} id={id} dir="ltr" type="text" inputMode="text" autoComplete="off"
          placeholder="۱۴۰۵/۰۹/۲۸" required={required} data-inline-warning="true"
          value={toPersianDigits(value)} onChange={(event) => onValueChange(toAsciiDigits(event.target.value))} />
        <button type="button" className={styles.open} aria-label="باز کردن تقویم شمسی"
          aria-haspopup="dialog" onClick={open}><CalendarDays size={18} /></button>
      </div>
      <FieldNotice fieldId={id} className={styles.issue} />

      <dialog ref={dialogRef} className={`${styles.calendar} motion-dialog`} dir="rtl" aria-labelledby={titleId}
        onClose={() => setCursor(undefined)}>
        <header className={styles.title}>
          <h3 id={titleId}>انتخاب تاریخ شمسی</h3>
          <button type="button" aria-label="بستن تقویم" onClick={() => dialogRef.current?.close()}><X size={19} /></button>
        </header>
        {start && next && cursor && today && (
          <>
            <div className={styles.month}>
              <button type="button" aria-label="ماه قبل" onClick={() => setCursor(monthStart(addCalendarDays(start, -1)))}><ChevronRight size={19} /></button>
              <strong aria-live="polite">{monthLabel.format(start)}</strong>
              <button type="button" aria-label="ماه بعد" onClick={() => setCursor(next)}><ChevronLeft size={19} /></button>
            </div>
            <div className={styles.week} aria-hidden="true">
              {weekdays.map((day) => <span key={day}>{day}</span>)}
            </div>
            <div className={styles.days} role="group" aria-label="روزهای ماه">
              {Array.from({ length: monthLength }, (_, index) => {
                const date = addCalendarDays(start, index);
                const active = cursor.getTime() === date.getTime();
                const chosen = selected?.getTime() === date.getTime();
                const isToday = today.getTime() === date.getTime();
                return (
                  <button type="button" key={date.getTime()} ref={active ? dayRef : undefined} tabIndex={active ? 0 : -1}
                    style={index === 0 ? { gridColumnStart: firstColumn + 1 } : undefined}
                    aria-label={fullLabel.format(date)} aria-current={isToday ? "date" : undefined} aria-pressed={chosen}
                    onKeyDown={(event) => onDayKey(event, date)} onClick={() => choose(date)}>
                    {formatAmount(index + 1)}
                  </button>
                );
              })}
            </div>
            <footer className={styles.actions}>
              <button type="button" onClick={() => choose(today)}>امروز</button>
              {!required && value && <button type="button" onClick={() => {
                onValueChange("");
                clearFieldWarning?.(inputRef.current);
                dialogRef.current?.close();
                inputRef.current?.focus();
              }}>پاک کردن تاریخ</button>}
            </footer>
          </>
        )}
      </dialog>
    </div>
  );
}
