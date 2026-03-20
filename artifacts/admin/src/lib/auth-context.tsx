import React, { createContext, useContext, useState, useEffect } from "react";
import type { AdminUser } from "@workspace/api-client-react";

interface AuthContextType {
  user: AdminUser | null;
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (token: string, user: AdminUser) => void;
  logout: () => void;
  hasRole: (requiredRole: string) => boolean;
}

const ROLES: Record<string, number> = {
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

  useEffect(() => {
    const storedToken = localStorage.getItem("florence_admin_token");
    const storedUser = localStorage.getItem("florence_admin_user");
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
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
  };

  const hasRole = (requiredRole: string) => {
    if (!user) return false;
    return (ROLES[user.role] ?? 0) >= (ROLES[requiredRole] ?? 99);
  };

  return (
    <AuthContext.Provider value={{ user, admin: user, token, isAuthenticated: !!token && !!user, isReady, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
