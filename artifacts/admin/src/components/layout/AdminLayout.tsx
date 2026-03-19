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
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, role: "support" },
  { href: "/projects", label: "Projects", icon: FolderOpen, role: "editor" },
  { href: "/appointments", label: "Appointments", icon: Calendar, role: "support" },
  { href: "/contacts", label: "Contacts", icon: Mail, role: "support" },
  { href: "/careers", label: "Careers", icon: Briefcase, role: "editor" },
  { href: "/applications", label: "Applications", icon: FileText, role: "manager" },
  { href: "/payments", label: "Payments", icon: CreditCard, role: "manager" },
  { href: "/users", label: "Website Users", icon: Users, role: "manager" },
  { href: "/clients", label: "Showcase Clients", icon: Star, role: "manager" },
  { href: "/system-users", label: "System Users", icon: UserCog, role: "admin" },
  { href: "/audit-logs", label: "Audit Logs", icon: ShieldAlert, role: "admin" },
  { href: "/settings", label: "Settings", icon: Settings, role: "super_admin" },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, hasRole, isAuthenticated } = useAuth();
  const [location] = useLocation();

  if (!isAuthenticated) return null; // Let router handle redirect

  const visibleNav = navItems.filter(item => hasRole(item.role));

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/[0.05] bg-card/50 backdrop-blur-xl flex flex-col">
        <div className="flex h-20 items-center px-6 border-b border-white/[0.05]">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
              <span className="text-accent-foreground font-display font-bold text-xl leading-none">F</span>
            </div>
            <div>
              <h1 className="font-display font-bold text-white tracking-widest text-lg leading-tight">FLORENCE</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Admin Portal</p>
            </div>
          </div>
        </div>

        <div className="p-4 border-b border-white/[0.05] flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold font-display uppercase">
            {user?.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-primary capitalize tracking-wider font-medium">{user?.role.replace('_', ' ')}</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {visibleNav.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-white/[0.03] hover:text-white"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive ? "text-primary" : "text-muted-foreground")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.05]">
          <button 
            onClick={logout}
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pl-64 flex flex-col min-h-screen">
        <header className="h-20 border-b border-white/[0.05] bg-card/30 backdrop-blur-md sticky top-0 z-30 flex items-center px-8">
          <h2 className="text-xl font-display font-semibold text-white capitalize">
            {location.split('/')[1] || 'Dashboard'}
          </h2>
        </header>
        <div className="flex-1 p-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="mx-auto max-w-7xl"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
