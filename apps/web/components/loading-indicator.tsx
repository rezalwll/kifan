import styles from "./loading-indicator.module.css";

export function LoadingIndicator({ label = "در حال بارگذاری" }: { label?: string }) {
  return (
    <div className={styles.spinner} role="status">
      <span className="sr-only">{label}</span>
    </div>
  );
}
