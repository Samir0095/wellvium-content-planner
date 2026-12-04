"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  CalendarClock,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Sparkles,
  Target,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, hint: "Overview" },
  { href: "/ideas", label: "Content Ideas", icon: Lightbulb, hint: "Vault" },
  { href: "/scripts", label: "Scripts", icon: FileText, hint: "Teleprompter" },
  { href: "/publishing", label: "Publishing", icon: CalendarClock, hint: "Queue" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, hint: "Metrics" },
  { href: "/goals", label: "Goals", icon: Target, hint: "Cadence" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#0e1f1b] via-[#0c1a17] to-[#08120f] px-4 py-6 text-[#e7ece9] border-r border-[#1e352f]">
      <div>
        {/* Brand Monogram */}
        <div className="mb-8 px-2">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1b7a66] to-[#0f5c4d] text-white shadow-lg shadow-black/30 ring-1 ring-white/15">
              <span className="font-editorial text-lg font-bold tracking-tight">W</span>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#d97706] ring-2 ring-[#0e1f1b]" />
            </div>
            <div>
              <p className="font-editorial text-base font-semibold tracking-tight text-white">
                Wellvium
              </p>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#84a69d]">
                Content Studio
              </p>
            </div>
          </div>
        </div>

        <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#66887f]">
          Production Suite
        </p>

        <nav aria-label="Primary Navigation" className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  active
                    ? "bg-gradient-to-r from-[#166d5b] to-[#115345] text-white shadow-md shadow-black/25 ring-1 ring-[#389b84]/40"
                    : "text-[#b6c9c3] hover:bg-[#162b25] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                      active ? "text-[#9be4d2]" : "text-[#789d93]"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`text-[10px] tracking-wide ${
                    active ? "text-[#b5efe1]" : "text-[#58786f] opacity-0 group-hover:opacity-100"
                  } transition-opacity`}
                >
                  {item.hint}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Studio Card */}
      <div className="space-y-3">
        <div className="rounded-xl border border-[#1f3932] bg-[#122620]/80 p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-semibold text-[#d4eae3]">
              <Sparkles className="h-3.5 w-3.5 text-[#e59866]" />
              5 Health Pillars
            </span>
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#85a59c]">
            Single-User Local Mode · SQLite + MVC + State, Observer &amp; Factory
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1">
            {["YT", "IG", "TT", "FB"].map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#1a332c] px-1.5 py-0.5 font-mono text-[10px] text-[#9ec0b7]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#1e352f] bg-[#0e1f1b] px-4 py-3 text-white lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0f5c4d] font-editorial text-sm font-bold">
            W
          </span>
          <span className="font-editorial text-sm font-semibold">
            Wellvium Content Studio
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="btn btn-ghost btn-sm text-white"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-64">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close navigation overlay"
            className="flex-1 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Warm Editorial Workspace */}
      <main className="flex-1 lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
