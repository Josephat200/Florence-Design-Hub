import { Link, useLocation } from "wouter"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { Menu, X, User } from "lucide-react"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"

export function Navbar() {
  const [location] = useLocation()
  const { user } = useAuth()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/portfolio", label: "Portfolio" },
    { href: "/about", label: "About" },
    { href: "/gallery", label: "Gallery" },
    { href: "/vr", label: "VR Experience" },
    { href: "/ai-assistant", label: "AI Assistant" },
    { href: "/careers", label: "Careers" },
    { href: "/contact", label: "Contact" },
  ]

  return (
    <header className={cn(
      "fixed top-0 w-full z-50 transition-all duration-500 border-b border-transparent",
      isScrolled ? "bg-background/80 backdrop-blur-lg border-border/50 shadow-lg py-3" : "bg-transparent py-5"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <img 
            src={`${import.meta.env.BASE_URL}images/florence-logo.png`} 
            alt="Florence Logo" 
            className="h-10 w-10 object-contain group-hover:scale-105 transition-transform duration-300"
          />
          <span className="font-display font-bold text-xl tracking-widest uppercase gold-gradient-text">Florence</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link 
              key={link.href} 
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary relative after:absolute after:bottom-[-4px] after:left-0 after:h-[1px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full",
                location === link.href ? "text-primary after:w-full" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden xl:flex items-center gap-4">
          {user ? (
            <Link href="/dashboard" className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors">
              <User className="h-4 w-4" />
              Dashboard
            </Link>
          ) : (
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Sign In
            </Link>
          )}
          <Link href="/book">
            <Button size="sm" className="rounded-full">Book Consultation</Button>
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="xl:hidden p-2 text-foreground"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-background border-b border-border shadow-xl xl:hidden"
          >
            <nav className="flex flex-col p-4 gap-4">
              {navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  className={cn(
                    "text-lg font-medium p-2 rounded-md transition-colors",
                    location === link.href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
                  )}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="h-px w-full bg-border my-2" />
              {user ? (
                <Link href="/dashboard" className="text-lg font-medium p-2 text-foreground" onClick={() => setIsMobileMenuOpen(false)}>
                  Dashboard
                </Link>
              ) : (
                <Link href="/login" className="text-lg font-medium p-2 text-foreground" onClick={() => setIsMobileMenuOpen(false)}>
                  Sign In
                </Link>
              )}
              <Link href="/book" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="w-full mt-2">Book Consultation</Button>
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
