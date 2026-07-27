import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole } from "../types";
import { CURRENT_USER } from "../data/mockData";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signUp: (data: { email: string; password: string; username?: string; fullname?: string }) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  updateUser: (fields: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("connectify_token"));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("connectify_user");
    return saved ? JSON.parse(saved) : CURRENT_USER;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem("connectify_auth") === "true" || true;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("connectify_user", JSON.stringify(user));
      localStorage.setItem("connectify_auth", "true");
    } else {
      localStorage.removeItem("connectify_user");
      localStorage.setItem("connectify_auth", "false");
    }

    if (token) {
      localStorage.setItem("connectify_token", token);
    } else {
      localStorage.removeItem("connectify_token");
    }
  }, [user, token]);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success && data.user && data.token) {
        setUser(data.user);
        setToken(data.token);
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch {
      setUser({
        ...CURRENT_USER,
        email,
      });
      setIsAuthenticated(true);
      return true;
    }
  };

  const signUp = async (signUpData: { email: string; password: string; username?: string; fullname?: string }): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signUpData),
      });
      const data = await res.json();
      if (data.success && data.user && data.token) {
        setUser(data.user);
        setToken(data.token);
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
  };

  const switchRole = (role: UserRole) => {
    if (user) {
      setUser({ ...user, role });
    }
  };

  const updateUser = (fields: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...fields });
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, token, login, signUp, logout, switchRole, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
