"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "홈", icon: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /> },
  { href: "/plan", also: "/result", label: "설계", icon: <path d="M5 4h14v16H5zM9 8h6M9 12h6M9 16h3" /> },
  { href: "/simulation", label: "시뮬레이션", icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
  { href: "/tax", label: "세액공제", icon: <path d="M4 5l4 14 4-10 4 10 4-14M3 11h18" /> },
  { href: "/me", label: "내 정보", icon: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" /> },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="bottom-nav" aria-label="주요 메뉴">
      <div className="side-brand">연금플랜<small>연금저축·IRP 적립 설계</small></div>
      <ul>
        {TABS.map((t) => {
          const active = t.href === "/" ? path === "/" : path.startsWith(t.href) || ("also" in t && path.startsWith(t.also as string));
          return (
            <li key={t.href}>
              <Link href={t.href} aria-current={active ? "page" : undefined}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{t.icon}</svg>
                <span>{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
