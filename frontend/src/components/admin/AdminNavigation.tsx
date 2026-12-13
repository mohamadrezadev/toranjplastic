"use client";

import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { usePathname } from "next/navigation";
import type { Capability } from "@/lib/auth";
import styles from "./AdminPortalShell.module.css";

type NavKey = "overview" | "inquiries" | "notifications" | "categories" | "products" | "media" | "services" | "materials" | "articles" | "pages" | "users" | "staff";

function NavIcon({ kind }: { kind: NavKey }) {
  const common = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  switch (kind) {
    case "overview":
      return <svg {...common}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 10v10h14V10" /></svg>;
    case "inquiries":
      return <svg {...common}><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h10" /></svg>;
    case "notifications":
      return <svg {...common}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>;
    case "categories":
      return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>;
    case "products":
      return <svg {...common}><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" /><path d="M3.3 8.2 12 13l8.7-4.8" /><path d="M12 22V13" /></svg>;
    case "media":
      return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="m21 16-5-5L5 20" /></svg>;
    case "services":
      return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.72 0-1.25.4-1.51 1z" /></svg>;
    case "materials":
      return <svg {...common}><path d="M12 2 4 7v10l8 5 8-5V7l-8-5z" /><path d="M12 22V12" /><path d="m20 7-8 5-8-5" /></svg>;
    case "articles":
      return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M8 13h8" /><path d="M8 17h5" /></svg>;
    case "pages":
      return <svg {...common}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8" /><path d="M8 12h8" /><path d="M8 16h4" /></svg>;
    case "users":
      return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><polyline points="17 11 19 13 23 9" /></svg>;
    case "staff":
      return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
  }
}

const destinations: ReadonlyArray<{ href: string; label: string; icon: NavKey; capability: Capability; exact?: boolean }> = [
  { href: "/admin", label: "نمای کلی", icon: "overview", exact: true, capability: "MANAGEMENT_ACCESS" },
  { href: "/admin/inquiries", label: "استعلام‌ها", icon: "inquiries", capability: "INQUIRY_OPERATIONS" },
  { href: "/admin/notifications", label: "اعلان‌ها", icon: "notifications", capability: "INQUIRY_OPERATIONS" },
  { href: "/admin/categories", label: "دسته‌بندی", icon: "categories", capability: "CONTENT_MANAGEMENT" },
  { href: "/admin/products", label: "محصولات", icon: "products", capability: "CONTENT_MANAGEMENT" },
  { href: "/admin/media", label: "رسانه‌ها", icon: "media", capability: "CONTENT_MANAGEMENT" },
  { href: "/admin/services", label: "خدمات", icon: "services", capability: "CONTENT_MANAGEMENT" },
  { href: "/admin/materials", label: "مواد اولیه", icon: "materials", capability: "CONTENT_MANAGEMENT" },
  { href: "/admin/articles", label: "مقالات", icon: "articles", capability: "CONTENT_MANAGEMENT" },
  { href: "/admin/pages", label: "صفحات", icon: "pages", capability: "CONTENT_MANAGEMENT" },
  { href: "/admin/users", label: "مدیریت کاربران", icon: "users", capability: "STAFF_MANAGEMENT" },
  { href: "/admin/staff", label: "کاربران سازمانی", icon: "staff", capability: "STAFF_MANAGEMENT" },
];

export function AdminNavigation({ capabilities }: { capabilities: Capability[] }) {
  const pathname = usePathname();
  return (
    <nav className={styles.navigation} aria-label="بخش‌های پنل مدیریت">
      {destinations.filter((item) => capabilities.includes(item.capability)).map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} color="inherit" type="inherit" className={active ? styles.activeLink : undefined} aria-current={active ? "page" : undefined}>
            <span className={styles.navMarker} aria-hidden="true"><NavIcon kind={item.icon} /></span>
            <Text as="span" color="inherit">{item.label}</Text>
          </Link>
        );
      })}
    </nav>
  );
}
