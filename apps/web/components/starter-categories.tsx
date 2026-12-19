"use client";

import { useState } from "react";
import { FormNotice } from "./form-notice";
import { ListPlus } from "lucide-react";
import { api, type Category } from "../lib/api";
import { formatAmount } from "../lib/format";
import styles from "./starter-categories.module.css";

export function StarterCategories({ token, onAdded }: {
  token: string;
  onAdded: (categories: Category[]) => void;
}) {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean }>();

  async function add() {
    setPending(true);
    setFeedback(undefined);
    try {
      const result = await api.addStarterCategories(token);
      onAdded(result.categories);
      setFeedback({ text: result.added
        ? formatAmount(result.added) + " دسته اضافه شد."
        : "دسته‌های آماده از قبل اضافه شده‌اند." });
    } catch (error) {
      setFeedback({ text: error instanceof Error ? error.message : "افزودن دسته‌ها انجام نشد.", error: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.starter}>
      <button type="button" disabled={pending} onClick={add}>
        <ListPlus size={17} />{pending ? "در حال افزودن دسته‌ها…" : "افزودن دسته‌های آماده"}
      </button>
      {feedback && (feedback.error
        ? <FormNotice>{feedback.text}</FormNotice>
        : <span role="status">{feedback.text}</span>)}
    </div>
  );
}
