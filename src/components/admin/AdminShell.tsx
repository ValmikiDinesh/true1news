"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Bot,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Scale,
  Shield,
  Users,
  Video,
  X,
} from "lucide-react";
import { hasPermission } from "@/lib/auth/permissions";
import type { AuthenticatedUser } from "@/lib/auth/session";
import type { Permission } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: Permission;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/news", label: "News Articles", icon: Newspaper, permission: "news:read" },
  { href: "/admin/videos", label: "YouTube Videos", icon: Video, permission: "video:read" },
  {
    href: "/admin/constitution",
    label: "Constitution",
    icon: BookOpen,
    permission: "constitution:read",
  },
  {
    href: "/admin/legal",
    label: "Legal Awareness",
    icon: Scale,
    permission: "legal:read",
  },
  {
    href: "/admin/media",
    label: "Media Library",
    icon: ImageIcon,
    permission: "media:manage",
  },
  {
    href: "/admin/ai-presenter",
    label: "AI Presenter",
    icon: Bot,
    permission: "ai_presenter:manage",
  },
  { href: "/admin/users", label: "Users & Roles", icon: Users, permission: "users:manage" },
  {
    href: "/admin/audit-logs",
    label: "Audit & Settings",
    icon: Shield,
    permission: "audit:view",
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: AuthenticatedUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.permission || hasPermission(user.roleSlug, item.permission)
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#0f2544] text-slate-200">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
        <Link href="/admin" className="block">
          <div className="inline-block rounded-lg bg-white p-1.5">
            <Image
              src="/images/true1news-logo.png"
              alt="TRUE1NEWS Admin"
              width={160}
              height={86}
              className="h-auto w-[142px] object-contain"
            />
          </div>
          <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-widest text-amber-300">
            Admin Console
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded p-1 text-slate-300 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "bg-white/15 text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 text-xs">
        <p className="font-bold text-white truncate">{user.name}</p>
        <p className="text-slate-400 truncate">{user.email}</p>
        <span className="mt-1 inline-block rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
          {user.roleSlug.replace("_", " ")}
        </span>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
          >
            <FileText className="h-3.5 w-3.5" />
            Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded bg-red-600/80 px-2.5 py-1 font-semibold text-white hover:bg-red-600 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-md border border-slate-200 p-2 text-slate-700 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm font-bold text-[#0f2544] sm:text-base">
              TRUE1NEWS Editorial & Legal Operations
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            View Website →
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
