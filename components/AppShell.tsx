"use client";

import Link from "next/link";
import Image from "next/image";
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
  const [desktop] = useState(() => typeof window !== "undefined" && Boolean(window.asteriaDesktop?.isElectron));

  return (
    <div className="app-shell">
      <header className={`topbar${desktop ? " desktop-frame" : ""}`}>
        <div className="topbar-inner drag-region">
          <Link href="/" className="brand no-drag" aria-label="Asteria home">
            <Image className="brand-asset" src="/asteria-horizontal.png" width={118} height={48} alt="" priority />
          </Link>

          <nav className="desktop-nav no-drag" aria-label="Primary navigation">
            {navigation.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href} className={active ? "nav-link active" : "nav-link"}>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="topbar-actions no-drag">
            <span className="local-status"><i /> Local</span>
            {desktop && window.asteriaDesktop?.platform !== "darwin" && (
              <div className="window-controls no-drag">
                <button type="button" onClick={() => window.asteriaDesktop?.minimize()} aria-label="Minimize">−</button>
                <button type="button" onClick={() => window.asteriaDesktop?.maximize()} aria-label="Maximize">□</button>
                <button type="button" className="close" onClick={() => window.asteriaDesktop?.close()} aria-label="Close">×</button>
              </div>
            )}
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
