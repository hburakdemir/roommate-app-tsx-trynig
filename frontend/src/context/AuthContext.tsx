import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { User } from "../types";
import { api } from "../lib/api";

interface AuthCtx {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (firstName: string, password: string) => Promise<void>;
  register: (firstName: string, lastName: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthCtx>(null!);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    api.users.me()
      .then(setUser)
      .catch(() => { localStorage.removeItem("token"); setToken(null); })
      .finally(() => setLoading(false));
  }, [token]);

  const store = (res: { token: string; user: User }) => {
    localStorage.setItem("token", res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const login = async (firstName: string, password: string) => store(await api.auth.login(firstName, password));
  const register = async (firstName: string, lastName: string, password: string) => store(await api.auth.register(firstName, lastName, password));
  const logout = () => { localStorage.removeItem("token"); setToken(null); setUser(null); };

  return <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
