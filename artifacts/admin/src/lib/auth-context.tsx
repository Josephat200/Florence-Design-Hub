import React, { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "wouter";
import type { AdminUser } from "@workspace/api-client-react";

interface AuthContextType {
  user: AdminUser | null;
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: AdminUser) => void;
  logout: () => void;
  hasRole: (requiredRole: string) => boolean;
}

const ROLES = {
  support: 1,
  editor: 2,
  manager: 3,
  admin: 4,
  super_admin: 5,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const storedToken = localStorage.getItem("florence_admin_token");
    const storedUser = localStorage.getItem("florence_admin_user");
    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem("florence_admin_token");
        localStorage.removeItem("florence_admin_user");
      }
    }
    setIsReady(true);
  }, []);

  const login = (newToken: string, newUser: AdminUser) => {
    localStorage.setItem("florence_admin_token", newToken);
    localStorage.setItem("florence_admin_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem("florence_admin_token");
    localStorage.removeItem("florence_admin_user");
    setToken(null);
    setUser(null);
    setLocation("/login");
  };

  const hasRole = (requiredRole: string) => {
    if (!user) return false;
    const userLevel = ROLES[user.role as keyof typeof ROLES] || 0;
    const requiredLevel = ROLES[requiredRole as keyof typeof ROLES] || 0;
    return userLevel >= requiredLevel;
  };

  if (!isReady) return null;

  return (
    <AuthContext.Provider value={{ user, admin: user, token, isAuthenticated: !!token, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
