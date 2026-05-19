"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Home,
  Users,
  GraduationCap,
  Calendar,
  CalendarDays,
  BookOpen,
  ListTodo,
  ShieldAlert,
  Megaphone,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

// ====== Types ======

interface SidebarItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

// ====== Menu Config ======

const sidebarGroups: SidebarGroup[] = [
  {
    title: "UTAMA",
    items: [
      { href: "/dashboard", label: "Beranda", icon: Home },
    ],
  },
  {
    title: "DATA MASTER",
    items: [
      { href: "/dashboard/santri", label: "Data Santri", icon: GraduationCap },
      { href: "/dashboard/staf", label: "Data Staf", icon: Users },
    ],
  },
  {
    title: "AKADEMIK",
    items: [
      { href: "/dashboard/akademik/anggota-kelas", label: "Anggota Kelas", icon: Users },
      { href: "/dashboard/akademik/jadwal", label: "Jadwal Kelas", icon: Calendar },
      { href: "/dashboard/akademik/jurnal", label: "Jurnal Kelas", icon: BookOpen },
      { href: "/dashboard/akademik/kalender", label: "Kalender Akademik", icon: CalendarDays },
    ],
  },
  {
    title: "HALAQAH",
    items: [
      { href: "/dashboard/halaqah/anggota", label: "Anggota Halaqah", icon: Users },
      { href: "/dashboard/halaqah/catatan", label: "Catatan Hafalan", icon: BookOpen },
      { href: "/dashboard/halaqah/kurikulum", label: "Target Halaqah", icon: ListTodo },
    ],
  },
  {
    title: "KEPENGASUHAN",
    items: [
      { href: "/dashboard/kedisiplinan", label: "Poin & Perizinan", icon: ShieldAlert },
      { href: "/dashboard/asrama", label: "Asrama", icon: Home },
    ],
  },
  {
    title: "LAINNYA",
    items: [
      { href: "/dashboard/informasi", label: "Informasi", icon: Megaphone },
      { href: "/dashboard/pengaturan", label: "Pengaturan", icon: Settings },
    ],
  },
];

// ====== Sidebar Component ======

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  const toggleGroup = (title: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(title)) {
        next.delete(title);
      } else {
        next.add(title);
      }
      return next;
    });
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="sidebar-inner">
      {/* Navigation */}
      <nav className="sidebar-nav">
        {sidebarGroups.map((group) => {
          const isCollapsed = collapsedGroups.has(group.title);
          return (
            <div key={group.title} className="sidebar-group">
              <button
                type="button"
                className="sidebar-group-title"
                onClick={() => toggleGroup(group.title)}
              >
                <span>{group.title}</span>
                <ChevronDown
                  className={cn(
                    "sidebar-group-chevron",
                    isCollapsed && "sidebar-group-chevron--collapsed"
                  )}
                />
              </button>
              {!isCollapsed && (
                <div className="sidebar-group-items">
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "sidebar-item",
                        isActive(item.href) && "sidebar-item--active"
                      )}
                    >
                      <item.icon className="sidebar-item-icon" />
                      <span>{item.label}</span>
                      {isActive(item.href) && (
                        <div className="sidebar-item-indicator" />
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="sidebar-user">
        <div className="sidebar-user-info">
          <div className="sidebar-user-avatar">
            {user?.nama?.charAt(0) ?? "A"}
          </div>
          <div className="sidebar-user-details">
            <p className="sidebar-user-name">{user?.nama ?? "Admin"}</p>
            <p className="sidebar-user-role">
              {user?.role === "admin"
                ? "Administrator"
                : user?.role === "guru"
                ? "Guru"
                : "Wali Santri"}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="sidebar-logout"
          onClick={logout}
          title="Keluar"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        type="button"
        className="sidebar-mobile-trigger"
        onClick={() => setMobileOpen(true)}
        aria-label="Buka menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Desktop sidebar */}
      <aside className="sidebar sidebar--desktop">{sidebarContent}</aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)}>
          <aside
            className="sidebar sidebar--mobile"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="sidebar-mobile-close"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
