"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "./Input";
import {
  formatGregorianIsoDate,
  formatJalaliInput,
  gregorianToJalaliString,
  JALALI_MONTH_NAMES,
  JALALI_WEEKDAYS_SHORT,
  jalaliMonthLength,
  jalaliStringToGregorianIso,
  jalaliWeekdayIndex,
  pad2,
  parseJalaliString,
  toGregorian,
  toJalali,
} from "./jalali";
import styles from "./JalaliDateInput.module.css";

export interface JalaliDateInputProps {
  label: string;
  name: string;
  defaultValue?: string;
  helpText?: string;
  required?: boolean;
  withTime?: boolean;
  id?: string;
}

function splitInitialValue(defaultValue: string | undefined, withTime: boolean): { dateIso: string; time: string } {
  const raw = (defaultValue ?? "").trim();
  if (!raw) return { dateIso: "", time: withTime ? "23:59" : "" };
  if (withTime) {
    const match = raw.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
    if (match) return { dateIso: match[1], time: match[2] };
  }
  const dateMatch = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return { dateIso: dateMatch ? dateMatch[1] : "", time: withTime ? "23:59" : "" };
}

function todayJalali(): { jy: number; jm: number; jd: number } {
  const now = new Date();
  return toJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function JalaliDateInput({
  label,
  name,
  defaultValue,
  helpText,
  required,
  withTime = false,
  id,
}: JalaliDateInputProps) {
  const initial = splitInitialValue(defaultValue, withTime);
  const initialJalali = initial.dateIso ? gregorianToJalaliString(initial.dateIso) : "";
  const [text, setText] = useState(initialJalali);
  const [time, setTime] = useState(initial.time);
  const [gregorianDate, setGregorianDate] = useState(initial.dateIso);
  const [error, setError] = useState<string | undefined>(undefined);
  const [open, setOpen] = useState(false);

  const initialView = (initialJalali ? parseJalaliString(initialJalali) : null) ?? todayJalali();
  const [viewYear, setViewYear] = useState(initialView.jy);
  const [viewMonth, setViewMonth] = useState(initialView.jm);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleTextChange = (nextText: string) => {
    setText(nextText);
    const trimmed = nextText.trim();
    if (!trimmed) {
      setGregorianDate("");
      setError(undefined);
      return;
    }
    const iso = jalaliStringToGregorianIso(trimmed);
    if (iso) {
      setGregorianDate(iso);
      setError(undefined);
      const parsed = parseJalaliString(trimmed);
      if (parsed) {
        setViewYear(parsed.jy);
        setViewMonth(parsed.jm);
      }
    } else {
      setGregorianDate("");
      setError("تاریخ شمسی معتبر وارد کنید (مثلاً 1405/09/08).");
    }
  };

  const selectJalaliDay = (jy: number, jm: number, jd: number) => {
    const formatted = formatJalaliInput(jy, jm, jd);
    const { gy, gm, gd } = toGregorian(jy, jm, jd);
    setText(formatted);
    setGregorianDate(formatGregorianIsoDate(gy, gm, gd));
    setError(undefined);
    if (!withTime) setOpen(false);
  };

  const prevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedParsed = parseJalaliString(text);
  const daysInMonth = jalaliMonthLength(viewYear, viewMonth);
  const startOffset = jalaliWeekdayIndex(viewYear, viewMonth, 1);
  const hiddenValue = gregorianDate ? (withTime ? `${gregorianDate}T${time || "23:59"}` : gregorianDate) : "";

  return (
    <div ref={rootRef} className={styles.wrapper}>
      <input type="hidden" name={name} value={hiddenValue} />
      <div className={styles.row}>
        <div className={styles.inputGrow}>
          <Input
            id={id}
            label={label}
            type="text"
            value={text}
            onChange={(event) => handleTextChange(event.target.value)}
            onFocus={() => setOpen(true)}
            placeholder="1405/09/08"
            inputMode="numeric"
            dir="ltr"
            helpText={helpText}
            error={error}
            required={required}
          />
        </div>
        <button
          type="button"
          className={styles.trigger}
          aria-label={`انتخاب تاریخ شمسی برای ${label}`}
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </button>
      </div>

      {open ? (
        <div className={styles.popover} role="dialog" aria-label={`تقویم شمسی ${label}`}>
          <div className={styles.header}>
            <button type="button" className={styles.navButton} aria-label="ماه قبل" onClick={prevMonth}>‹</button>
            <span className={styles.monthTitle}>{JALALI_MONTH_NAMES[viewMonth - 1]} {viewYear.toLocaleString("fa-IR", { useGrouping: false })}</span>
            <button type="button" className={styles.navButton} aria-label="ماه بعد" onClick={nextMonth}>›</button>
          </div>

          <div className={styles.weekdays} aria-hidden="true">
            {JALALI_WEEKDAYS_SHORT.map((day) => <span key={day}>{day}</span>)}
          </div>

          <div className={styles.daysGrid}>
            {Array.from({ length: startOffset }).map((_, index) => <span key={`empty-${index}`} />)}
            {Array.from({ length: daysInMonth }, (_, index) => index + 1).map((day) => {
              const isSelected = selectedParsed?.jy === viewYear && selectedParsed?.jm === viewMonth && selectedParsed?.jd === day;
              return (
                <button
                  key={day}
                  type="button"
                  className={isSelected ? `${styles.dayButton} ${styles.daySelected}` : styles.dayButton}
                  onClick={() => selectJalaliDay(viewYear, viewMonth, day)}
                >
                  {day.toLocaleString("fa-IR")}
                </button>
              );
            })}
          </div>

          {withTime ? (
            <div className={styles.timeRow}>
              <label htmlFor={`${name}-time`}>ساعت:</label>
              <input
                id={`${name}-time`}
                type="time"
                className={styles.timeInput}
                value={time}
                onChange={(event) => setTime(event.target.value)}
                dir="ltr"
              />
            </div>
          ) : null}

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.footerAction}
              onClick={() => {
                const t = todayJalali();
                setViewYear(t.jy);
                setViewMonth(t.jm);
                selectJalaliDay(t.jy, t.jm, t.jd);
              }}
            >
              امروز
            </button>
            <button
              type="button"
              className={styles.footerAction}
              onClick={() => {
                setText("");
                setGregorianDate("");
                setError(undefined);
                setOpen(false);
              }}
            >
              پاک‌کردن
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export { pad2 };
