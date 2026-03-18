import { ReactNode, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { Link, useLocation } from "wouter"
import { LayoutDashboard, History, CreditCard, LogOut, Loader2, ArrowLeft } from "lucide-react"

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, isLoading, logout, token } = useAuth()
  const [location] = useLocation()

  useEffect(() => {
    if (!isLoading && !token) {
      window.location.href = import.meta.env.BASE_URL + "login"
    }
  }, [isLoading, token])

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const links = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/history", label: "History", icon: History },
    { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-card border-r border-border flex flex-col shrink-0 relative z-20">
        <div className="p-6 border-b border-border">
          <Link href="/" className="flex items-center gap-3 group mb-8">
            <ArrowLeft className="w-4 h-4 text-muted-foreground group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Back to Site</span>
          </Link>
          <h2 className="font-display font-bold text-xl text-foreground">Welcome,</h2>
          <p className="text-primary font-medium truncate">{user.name}</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {links.map(link => {
            const Icon = link.icon
            const active = location === link.href
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors font-medium text-sm ${
                  active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </Link>
            )
          })}
        </nav>
        
        <div className="p-4 border-t border-border">
          <button 
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 w-full text-left text-destructive hover:bg-destructive/10 rounded-md transition-colors text-sm font-medium"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-background/50">
        <div className="max-w-5xl mx-auto p-6 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  )
}
