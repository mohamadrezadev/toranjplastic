"use client";

import { useEffect, useRef } from "react";
import styles from "./Auth.module.css";

interface SpherePoint {
  x: number;
  y: number;
  z: number;
}

const POINT_COUNT = 155;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const SPHERE_POINTS: SpherePoint[] = Array.from({ length: POINT_COUNT }, (_, i) => {
  const y = 1 - (i / (POINT_COUNT - 1)) * 2;
  const rad = Math.sqrt(1 - y * y);
  const theta = GOLDEN_ANGLE * i;
  return { x: Math.cos(theta) * rad, y, z: Math.sin(theta) * rad };
});

function readThemeRgb(element: HTMLElement | null, varName: string, fallback: string): string {
  if (!element || typeof getComputedStyle !== "function") return fallback;
  const raw = getComputedStyle(element).getPropertyValue(varName).trim().replace(/"/g, "");
  return raw || fallback;
}

export function AuthShowcaseVisual() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const aside = canvas?.closest("aside") ?? null;
    if (!canvas || !aside) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    let isReduced = Boolean(reducedMotionQuery?.matches);

    let targetRotX = 0;
    let targetRotY = 0;
    let pulse = 0;
    let angleY = 0.2;
    let angleX = 0.22;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = (): boolean => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = aside.getBoundingClientRect();
      width = rect.width || 360;
      height = rect.height || 156;
      const nextWidth = Math.max(1, Math.round(width * dpr));
      const nextHeight = Math.max(1, Math.round(height * dpr));
      const changed = canvas.width !== nextWidth || canvas.height !== nextHeight;
      if (changed) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return changed;
    };

    const drawFrame = () => {
      if (!width || !height) resize();
      ctx.clearRect(0, 0, width, height);

      if (!isReduced) {
        angleY += 0.004 + targetRotY * 0.011;
        angleX += (0.22 + targetRotX * 0.55 - angleX) * 0.06;
        pulse = Math.max(0, pulse - 0.02);
      }

      const isLight = document.documentElement.dataset.theme !== "dark";
      const frontRgb = readThemeRgb(
        aside,
        "--auth-dot-front-rgb",
        isLight ? "36, 65, 70" : "218, 240, 237",
      );
      const backRgb = readThemeRgb(
        aside,
        "--auth-dot-back-rgb",
        isLight ? "79, 102, 103" : "127, 151, 148",
      );

      const isMob = width < 460;
      const cx = isMob ? width * 0.14 : width * 0.5;
      const cy = isMob ? height * 0.42 : height * 0.45;
      const radius =
        (isMob ? Math.min(width, height) * 0.52 : Math.min(width, height) * 0.4) *
        (1 + pulse * 0.08);
      const mobFade = isMob ? 0.48 : 1;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const projected = SPHERE_POINTS.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;
        const scale = 2.5 / (2.5 - z2);
        return { x: cx + x1 * radius * scale, y: cy + y2 * radius * scale, z: z2, s: scale };
      }).sort((a, b) => a.z - b.z);

      const aura = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(14, radius * 1.25));
      aura.addColorStop(0, `rgba(${backRgb}, ${(isLight ? 0.14 : 0.22) + pulse * 0.14})`);
      aura.addColorStop(1, `rgba(${backRgb}, 0)`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 0.6;
      for (let i = 0; i < projected.length; i += 1) {
        if (projected[i].z < -0.1) continue;
        for (let j = i + 1; j < projected.length; j += 1) {
          if (projected[j].z < -0.1) continue;
          const dx = projected[i].x - projected[j].x;
          const dy = projected[i].y - projected[j].y;
          const dist = dx * dx + dy * dy;
          if (dist < 1700) {
            const alpha = (1 - dist / 1700) * (isLight ? 0.14 : 0.19) * (projected[i].z + 0.6) * mobFade;
            ctx.strokeStyle = `rgba(${frontRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(projected[i].x, projected[i].y);
            ctx.lineTo(projected[j].x, projected[j].y);
            ctx.stroke();
          }
        }
      }

      for (const p of projected) {
        const depth = (p.z + 1) * 0.5;
        const dotRadius = (1.5 + depth * 2.9) * p.s * 0.72;
        const alpha = ((isLight ? 0.14 : 0.16) + depth * (isLight ? 0.58 : 0.78)) * mobFade;
        ctx.fillStyle = `rgba(${depth > 0.68 ? frontRgb : backRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      drawFrame();
      if (!isReduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (isReduced) return;
      const rect = aside.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      const mx = (nx - 0.5) * 2;
      const my = (ny - 0.5) * 2;
      targetRotY = mx * 0.65;
      targetRotX = my * 0.42;
      aside.style.setProperty("--mx", `${nx * 100}%`);
      aside.style.setProperty("--my", `${ny * 100}%`);
      if (cardRef.current) {
        cardRef.current.style.setProperty("--ry", `${mx * 9}deg`);
        cardRef.current.style.setProperty("--rx", `${-my * 8}deg`);
        cardRef.current.style.setProperty("--gx", `${nx * 100}%`);
        cardRef.current.style.setProperty("--gy", `${ny * 100}%`);
      }
    };

    const handleMouseLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
      if (cardRef.current) {
        cardRef.current.style.setProperty("--ry", "0deg");
        cardRef.current.style.setProperty("--rx", "0deg");
      }
    };

    const handlePulse = () => {
      if (isReduced) return;
      pulse = 1;
    };

    const handleResize = () => {
      if (resize() && isReduced) drawFrame();
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      isReduced = event.matches;
      window.cancelAnimationFrame(rafId);
      if (isReduced) {
        pulse = 0;
        targetRotX = 0;
        targetRotY = 0;
        if (cardRef.current) {
          cardRef.current.style.setProperty("--ry", "0deg");
          cardRef.current.style.setProperty("--rx", "0deg");
        }
        drawFrame();
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const themeObserver = new MutationObserver(() => {
      if (isReduced) drawFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const resizeObserver =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(() => {
            handleResize();
          })
        : null;
    resizeObserver?.observe(aside);

    aside.addEventListener("mousemove", handleMouseMove);
    aside.addEventListener("mouseleave", handleMouseLeave);
    aside.addEventListener("click", handlePulse);
    window.addEventListener("toranj-auth-pulse", handlePulse);
    window.addEventListener("resize", handleResize);
    reducedMotionQuery?.addEventListener?.("change", handleMotionChange);

    resize();
    if (isReduced) {
      drawFrame();
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      aside.removeEventListener("mousemove", handleMouseMove);
      aside.removeEventListener("mouseleave", handleMouseLeave);
      aside.removeEventListener("click", handlePulse);
      window.removeEventListener("toranj-auth-pulse", handlePulse);
      window.removeEventListener("resize", handleResize);
      reducedMotionQuery?.removeEventListener?.("change", handleMotionChange);
      themeObserver.disconnect();
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <>
      <span className={styles.spotlight} aria-hidden="true" />
      <canvas ref={canvasRef} className={styles.sphereCanvas} aria-hidden="true" />
      <section className={styles.cardWrap} aria-label="روند پیگیری استعلام در پورتال">
        <article ref={cardRef} className={styles.glassCard}>
          <span className={styles.glassSheen} aria-hidden="true" />
          <header className={styles.gcHead}>
            <span className={styles.gcPill}>نسخه ۱ · جاری</span>
            <span className={styles.gcCode} dir="ltr">
              TP-TRJ-LA7536
            </span>
          </header>
          <ol className={styles.gcSteps}>
            <li className={`${styles.gcStep} ${styles.gcStepDone}`}>
              <span className={styles.gcNum} aria-hidden="true">
                ✓
              </span>
              <span className={styles.gcStepBody}>
                <strong className={styles.gcLabel}>ثبت استعلام مشتری</strong>
                <span className={styles.gcSub}>محصول، خدمات تزریق یا مواد اولیه</span>
              </span>
            </li>
            <li className={`${styles.gcStep} ${styles.gcStepDone}`}>
              <span className={styles.gcNum} aria-hidden="true">
                ✓
              </span>
              <span className={styles.gcStepBody}>
                <strong className={styles.gcLabel}>بررسی فنی و قیمت‌گذاری</strong>
                <span className={styles.gcSub}>پیشنهاد رسمی کارشناس ترنج</span>
              </span>
            </li>
            <li className={styles.gcStep}>
              <span className={styles.gcNum} aria-hidden="true">
                ۳
              </span>
              <span className={styles.gcStepBody}>
                <strong className={styles.gcLabel}>دریافت پیش‌فاکتور PDF اختصاصی</strong>
                <span className={styles.gcSub}>دانلود مستقیم و امن از داخل پنل</span>
              </span>
            </li>
          </ol>
          <footer className={styles.gcFoot}>
            <span>آماده دانلود خصوصی</span>
            <span dir="ltr">A4 · PDF</span>
          </footer>
        </article>
      </section>
    </>
  );
}
