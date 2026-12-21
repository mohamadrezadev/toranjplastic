"use client";

import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import styles from "./Content.module.css";

export function SkeletonImage({
  className,
  onLoad,
  onError,
  alt = "",
  showSkeleton = true,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { showSkeleton?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!showSkeleton) return;
    const el = imgRef.current;
    if (el && el.complete) {
      setLoaded(true);
    }
  }, [props.src, showSkeleton]);

  const combinedClassName = [className, showSkeleton && !loaded ? styles.mediaLoading : undefined].filter(Boolean).join(" ");

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      ref={imgRef}
      alt={alt}
      className={combinedClassName}
      onLoad={(event) => {
        setLoaded(true);
        onLoad?.(event);
      }}
      onError={(event) => {
        setLoaded(true);
        onError?.(event);
      }}
    />
  );
}
