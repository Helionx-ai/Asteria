"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Database,
  Library,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";

const navigation = [
  { href: "/", label: "Discover", icon: Compass },
  { href: "/library", label: "Library", icon: Library },
  { href: "/scenarios", label: "Scenarios", icon: Sparkles },
  { href: "/lorebooks", label: "Lorebooks", icon: Database },
  { href: "/docs", label: "Docs", icon: BookOpen },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand" aria-label="Asteria home">
            <span className="brand-mark" aria-hidden="true">A</span>
            <span>Asteria</span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {navigation.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href} className={active ? "nav-link active" : "nav-link"}>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="topbar-actions">
            <span className="local-status"><i /> Local</span>
            <button className="icon-button menu-button" type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label="Toggle navigation">
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className={active ? "mobile-nav-link active" : "mobile-nav-link"}>
                  <Icon size={18} /> {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </header>
      <main>{children}</main>
    </div>
  );
}
