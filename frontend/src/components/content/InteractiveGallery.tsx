"use client";

import { useState } from "react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import type { PublicImage } from "@/lib/public-content";
import { SkeletonImage } from "./SkeletonImage";
import styles from "./Content.module.css";

const persianNumber = (value: number) => value.toLocaleString("fa-IR");

export function InteractiveGallery({ images }: { images: PublicImage[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (images.length <= 1) return null;

  const current = images[activeIndex] ?? images[0];
  const prev = () => setActiveIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setActiveIndex((i) => (i + 1) % images.length);

  return (
    <section className={styles.gallery} aria-label="تصاویر محتوا">
      <div className={styles.galleryHeader}>
        <Heading level={2} color="inherit" className={styles.title}>
          گالری تصاویر
        </Heading>
        <Text size="sm" color="secondary" className={styles.galleryCounter}>
          {persianNumber(activeIndex + 1)} از {persianNumber(images.length)}
        </Text>
      </div>

      <div className={styles.carouselFrame}>
        <div className={styles.carouselStage}>
          <button
            type="button"
            className={`${styles.carouselNavBtn} ${styles.carouselNavPrev}`}
            onClick={prev}
            aria-label="تصویر قبلی"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          <SkeletonImage
            key={current.url}
            className={styles.carouselMainImg}
            src={current.url}
            alt={current.alt}
            width={current.width}
            height={current.height}
            loading="lazy"
            decoding="async"
          />

          <button
            type="button"
            className={`${styles.carouselNavBtn} ${styles.carouselNavNext}`}
            onClick={next}
            aria-label="تصویر بعدی"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        </div>

        {current.alt ? (
          <Text as="p" size="sm" color="secondary" className={styles.carouselCaption}>
            {current.alt}
          </Text>
        ) : null}

        <div className={styles.carouselThumbs} role="group" aria-label="انتخاب تصویر از گالری">
          {images.map((image, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={image.url}
                type="button"
                className={isActive ? `${styles.carouselThumbBtn} ${styles.carouselThumbBtnActive}` : styles.carouselThumbBtn}
                aria-label={`نمایش تصویر ${idx + 1}: ${image.alt}`}
                aria-pressed={isActive}
                onClick={() => setActiveIndex(idx)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- CMS media hosts use normalized public URLs. */}
                <img
                  src={image.url}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  className={styles.carouselThumbImg}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
