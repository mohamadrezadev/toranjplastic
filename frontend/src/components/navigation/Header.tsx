import { TopNav } from "@astryxdesign/core/TopNav";
import Link from "next/link";
import type { SVGProps } from "react";
import { accountRoute, inquiryRoute } from "@/design-system/routes";
import { Button } from "@/components/ui";
import { ThemeToggle } from "@/components/theme";
import { ActionLink } from "./ActionLink";
import { MobileNavigation } from "./MobileNavigation";
import { PrimaryNavigationItems } from "./PrimaryNavigationItems";
import styles from "./Navigation.module.css";

function SearchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function Brand() {
  return (
    <Link className={styles.brand} href="/" aria-label="ترنج پلاستیک — صفحه اصلی">
      <span className={styles.brandSymbol} aria-hidden="true" />
      <span className={styles.brandText}>
        <strong className={styles.brandTitle}>ترنج پلاستیک</strong>
        <span className={styles.brandSub}>تولید و خدمات تزریق</span>
      </span>
    </Link>
  );
}

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`${styles.headerInner} content-container`}>
        <TopNav
          label="ناوبری اصلی"
          heading={<Brand />}
          centerContent={<span className={styles.desktopOnly}><PrimaryNavigationItems placement="bar" /></span>}
          endContent={<>
            <span className={styles.desktopOnly}>
              <ThemeToggle />
              <Button href="/search" variant="secondary" rel="nofollow" aria-label="جست‌وجو" title="جست‌وجو" className={styles.searchIconLink}>
                <SearchIcon />
              </Button>
              <ActionLink href={inquiryRoute.path} emphasis="primary" rel="nofollow">{inquiryRoute.label}</ActionLink>
              <ActionLink href={accountRoute.path} rel="nofollow">{accountRoute.label}</ActionLink>
            </span>
            <MobileNavigation />
          </>}
        />
      </div>
    </header>
  );
}
