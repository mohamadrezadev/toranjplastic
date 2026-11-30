import Link from "next/link";
import { Input } from "@/components/ui";
import styles from "./PublicSearchBar.module.css";

export function PublicSearchBar({
  action,
  defaultValue,
  placeholder = "جست‌وجو…",
  label = "جست‌وجو",
}: {
  action: string;
  defaultValue?: string;
  placeholder?: string;
  label?: string;
}) {
  return (
    <form action={action} method="get" role="search" aria-label={label} className={styles.form}>
      <div className={styles.fieldRow}>
        <div className={styles.inputWrap}>
          <Input
            label={label}
            name="q"
            type="search"
            defaultValue={defaultValue ?? ""}
            placeholder={placeholder}
            maxLength={80}
          />
          <button type="submit" className={styles.iconSubmit} aria-label={label} title={label}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </div>
        {defaultValue ? (
          <Link href={action} className={styles.iconClear} aria-label="پاک‌کردن جست‌وجو" title="پاک‌کردن">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </Link>
        ) : null}
      </div>
    </form>
  );
}
