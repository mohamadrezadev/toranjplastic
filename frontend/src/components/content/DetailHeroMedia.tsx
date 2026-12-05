"use client";

import { useState } from "react";
import type { PublicImage } from "@/lib/public-content";
import { SkeletonImage } from "./SkeletonImage";
import styles from "./Content.module.css";

export function DetailHeroMedia({ images }: { images: PublicImage[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = images[activeIndex] ?? images[0];
  if (!current) return null;

  const prev = () => setActiveIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setActiveIndex((i) => (i + 1) % images.length);

  return (
    <div className={styles.detailMediaStack}>
      <div className={styles.heroStage}>
        {images.length > 1 ? (
          <button
            type="button"
            className={`${styles.carouselNavBtn} ${styles.carouselNavPrev}`}
            onClick={prev}
            aria-label="تصویر قبلی"
          >
            ›
          </button>
        ) : null}
        <SkeletonImage
          key={current.url}
          className={styles.heroMedia}
          src={current.url}
          alt={current.alt}
          width={current.width}
          height={current.height}
          fetchPriority="high"
        />
        {images.length > 1 ? (
          <button
            type="button"
            className={`${styles.carouselNavBtn} ${styles.carouselNavNext}`}
            onClick={next}
            aria-label="تصویر بعدی"
          >
            ‹
          </button>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div className={styles.heroThumbs} role="group" aria-label="تصاویر محصول">
          {images.map((img, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={img.url}
                type="button"
                className={isActive ? `${styles.heroThumbBtn} ${styles.heroThumbBtnActive}` : styles.heroThumbBtn}
                aria-label={`نمایش تصویر ${idx + 1}: ${img.alt}`}
                aria-pressed={isActive}
                onClick={() => setActiveIndex(idx)}
              >
                <img
                  src={img.url}
                  alt=""
                  width={img.width}
                  height={img.height}
                  className={styles.heroThumbImg}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
