import { createContext, useContext, ReactNode, useState, useEffect } from "react";
import { User } from "@workspace/api-client-react";
import { useGetCurrentUser } from "@workspace/api-client-react";
import { getAuthHeaders } from "../lib/utils";

interface AuthContextType {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("florence_token"));

  const { data: user, isLoading: isUserLoading } = useGetCurrentUser({
    query: {
      enabled: !!token,
      retry: false,
    },
    request: { headers: getAuthHeaders() }
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem("florence_token", token);
    } else {
      localStorage.removeItem("florence_token");
    }
  }, [token]);

  const login = (newToken: string) => setToken(newToken);
  const logout = () => {
    setToken(null);
    window.location.href = import.meta.env.BASE_URL;
  };

  return (
    <AuthContext.Provider value={{ token, user: user || null, isLoading: !!token && isUserLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
