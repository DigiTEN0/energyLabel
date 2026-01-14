import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "@shared/api";
import { getStoredUser, verifyAuth, clearAuth as clearAuthStorage } from "@/lib/auth";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is stored and verify token
    const storedUser = getStoredUser();
    if (storedUser) {
      setUser(storedUser);
    }

    // Verify token validity
    verifyAuth().then((verifiedUser) => {
      if (verifiedUser) {
        setUser(verifiedUser);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });
  }, []);

  const logout = () => {
    setUser(null);
    clearAuthStorage();
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    logout,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
