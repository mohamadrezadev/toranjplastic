import type { Metadata } from "next";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) { return children; }
