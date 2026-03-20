import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, FolderOpen, Calendar, Mail, Briefcase,
  FileText, CreditCard, Users, Star, UserCog, Settings, LogOut, ShieldAlert
} from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { href: "/dashboard",    label: "Dashboard",        icon: LayoutDashboard, role: "support" },
  { href: "/projects",     label: "Projects",         icon: FolderOpen,      role: "editor" },
  { href: "/appointments", label: "Appointments",     icon: Calendar,        role: "support" },
  { href: "/contacts",     label: "Contacts",         icon: Mail,            role: "support" },
  { href: "/careers",      label: "Careers",          icon: Briefcase,       role: "editor" },
  { href: "/applications", label: "Applications",     icon: FileText,        role: "manager" },
  { href: "/payments",     label: "Payments",         icon: CreditCard,      role: "manager" },
  { href: "/users",        label: "Website Users",    icon: Users,           role: "manager" },
  { href: "/clients",      label: "Showcase Clients", icon: Star,            role: "manager" },
  { href: "/system-users", label: "System Users",     icon: UserCog,         role: "admin" },
  { href: "/audit-logs",   label: "Audit Logs",       icon: ShieldAlert,     role: "admin" },
  { href: "/settings",     label: "Settings",         icon: Settings,        role: "super_admin" },
];

const PAGE_LABELS: Record<string, string> = {
  dashboard: "Dashboard", projects: "Projects", appointments: "Appointments",
  contacts: "Contacts", careers: "Careers", applications: "Applications",
  payments: "Payments", users: "Website Users", clients: "Showcase Clients",
  "system-users": "System Users", "audit-logs": "Audit Logs", settings: "Settings",
};

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, hasRole } = useAuth();
  const [location, navigate] = useLocation();

  const visibleNav = navItems.filter(item => hasRole(item.role));

  const currentSegment = location.split("/").filter(Boolean)[0] || "dashboard";
  const pageTitle = PAGE_LABELS[currentSegment] || currentSegment;

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/[0.05] bg-card/50 backdrop-blur-xl flex flex-col">
        {/* Logo */}
        <div className="flex h-20 items-center px-6 border-b border-white/[0.05]">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
              <span className="text-accent-foreground font-bold text-xl leading-none">F</span>
            </div>
            <div>
              <h1 className="font-bold text-white tracking-widest text-lg leading-tight">FLORENCE</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Admin Portal</p>
            </div>
          </div>
        </div>

        {/* User profile */}
        <div className="p-4 border-b border-white/[0.05] flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold uppercase text-sm shrink-0">
            {user?.name?.charAt(0) ?? "A"}
          </div>
          <div className="overflow-hidden min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-primary capitalize tracking-wider font-medium">
              {user?.role?.replace("_", " ")}
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {visibleNav.map((item) => {
            const isActive = location.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-white"
                )}
              >
                <item.icon className={cn("h-4 w-4 shrink-0", isActive ? "text-primary" : "text-muted-foreground")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/[0.05]">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pl-64 flex flex-col min-h-screen">
        <header className="h-16 border-b border-white/[0.05] bg-card/30 backdrop-blur-md sticky top-0 z-30 flex items-center px-8">
          <h2 className="text-lg font-semibold text-white">{pageTitle}</h2>
        </header>
        <div className="flex-1 p-8">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mx-auto max-w-7xl"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
