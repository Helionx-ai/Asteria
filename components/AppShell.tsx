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
  Settings,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

const navigation = [
  { href: "/", label: "Discover", icon: Compass },
  { href: "/library", label: "Library", icon: Library },
  { href: "/scenarios", label: "Scenarios", icon: Sparkles },
  { href: "/lorebooks", label: "Lorebooks", icon: Database },
  { href: "/docs", label: "Docs", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [desktop] = useState(() => typeof window !== "undefined" && Boolean(window.asteriaDesktop?.isElectron));
  const [update, setUpdate] = useState<{state:"available"|"downloading"|"downloaded"|"error";version?:string;releaseName?:string;releaseNotes?:string;percent?:number;message?:string}|null>(null);

  useEffect(() => {
    const desktopApi = window.asteriaDesktop;
    if (!desktopApi?.updater) return;
    desktopApi.updater.on("updater:available", (payload) => setUpdate({...payload,state:"available"}));
    desktopApi.updater.on("updater:not-available", () => setUpdate(null));
    desktopApi.updater.on("updater:progress", (payload) => setUpdate((current) => ({
      state: payload.state === "downloading" ? "downloading" : current?.state || "available",
      percent: payload.percent,
    })));
    desktopApi.updater.on("updater:downloaded", (payload) => setUpdate({...payload,state:"downloaded"}));
    desktopApi.updater.on("updater:error", (payload) => setUpdate({state:"error",message:payload.message}));
    const check = () => void desktopApi.updater.check();
    window.addEventListener("asteria:check-updates", check);
    return () => window.removeEventListener("asteria:check-updates", check);
  }, []);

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
      {update && (
        <aside className={`update-toast ${update.state}`} role="status">
          <div>
            <strong>
              {update.state === "error" ? "Update unavailable" : update.state === "downloaded" ? "Update ready — restarting" : update.state === "downloading" ? "Downloading update" : `Asteria ${update.version || ""}`}
            </strong>
            {update.state === "downloading" && <span>{Math.round(update.percent || 0)}%</span>}
            {update.state === "error" && <span>{update.message}</span>}
          </div>
          <button type="button" aria-label="Dismiss update notice" onClick={() => setUpdate(null)}>×</button>
        </aside>
      )}
      <main>{children}</main>
    </div>
  );
}
