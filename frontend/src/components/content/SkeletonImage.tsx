"use client";

import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import styles from "./Content.module.css";

export function SkeletonImage({
  className,
  onLoad,
  onError,
  alt = "",
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete) {
      setLoaded(true);
    }
  }, [props.src]);

  const combinedClassName = [className, !loaded ? styles.mediaLoading : undefined].filter(Boolean).join(" ");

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
