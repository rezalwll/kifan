"use client";

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { toAsciiDigits, toPersianDigits } from "../lib/format";

type Props = Omit<ComponentPropsWithoutRef<"input">, "type" | "value" | "defaultValue" | "onChange" | "dir" | "min" | "max"> & {
  value: string;
  onValueChange: (value: string) => void;
  range?: { min: number; max: number };
};

const separator = "٬";

function readValue(text: string) {
  const value = toAsciiDigits(text).replaceAll(separator, "").replace("٫", ".").replace("−", "-");
  // Commas in a pasted number are accepted only in the thousands positions.
  return /^-?\d{1,3}(,\d{3})+(\.\d*)?$/.test(value) ? value.replaceAll(",", "") : value;
}

function displayValue(value: string) {
  const parts = /^(-?)(\d*)(\.\d*)?$/.exec(value);
  if (!parts) return toPersianDigits(value);

  const [, sign, whole, fraction = ""] = parts;
  const firstGroupLength = whole.length % 3 || 3;
  const remaining = whole.slice(firstGroupLength).match(/\d{3}/g) ?? [];
  const grouped = [whole.slice(0, firstGroupLength), ...remaining].join(separator);
  return toPersianDigits(sign.replace("-", "−") + grouped + fraction.replace(".", "٫"));
}

function caretOffset(display: string, valueOffset: number) {
  let index = 0;
  while (index < display.length && valueOffset > 0) {
    if (display[index] !== separator) valueOffset--;
    index++;
  }
  return index;
}

export function NumericInput({ value, onValueChange, inputMode = "numeric", range, style, ...props }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const { min, max } = range ?? {};
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || min === undefined || max === undefined) return;
    const valid = value === "" || (/^\d+$/.test(value) && Number(value) >= min && Number(value) <= max);
    const bounds = toPersianDigits(min + " تا " + max);
    input.setCustomValidity(valid ? "" : "عدد صحیح بین " + bounds + " وارد کن.");
  }, [value, min, max]);

  return (
    <input {...props} ref={inputRef} type="text" dir="ltr" inputMode={inputMode} style={{ textAlign: "right", ...style }}
      value={displayValue(value)} onChange={(event) => {
        const input = event.currentTarget;
        const typed = input.value;
        const caret = input.selectionStart ?? typed.length;
        let next = readValue(typed);
        const beforeCaret = typed.slice(0, caret).replaceAll(separator, "");
        let offset = next.includes(",") ? beforeCaret.length : beforeCaret.replaceAll(",", "").length;

        // If a deletion hit an inserted separator, remove the adjacent digit.
        const inputType = (event.nativeEvent as InputEvent).inputType;
        if (next === value && typed !== displayValue(value)) {
          const digit = inputType === "deleteContentBackward" ? offset - 1
            : inputType === "deleteContentForward" ? offset : -1;
          if (/\d/.test(next.charAt(digit))) {
            next = next.slice(0, digit) + next.slice(digit + 1);
            offset = digit;
          }
        }

        const formatted = displayValue(next);
        if (formatted !== typed) {
          input.value = formatted;
          const position = caretOffset(formatted, offset);
          input.setSelectionRange(position, position);
        }
        onValueChange(next);
      }} />
  );
}
