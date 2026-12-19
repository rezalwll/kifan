import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./form-notice.module.css";

export function FormNotice({ children, id, className }: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div id={id} role="alert" dir="rtl" className={className ? styles.notice + " " + className : styles.notice}>
      <CircleAlert aria-hidden="true" size={18} />
      <div>{children}</div>
    </div>
  );
}
