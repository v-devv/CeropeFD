import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { API } from "../api";  

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const normalize = (res) => {
    if (!res) return null;
    return res.user ?? res;
  };

  const refreshUser = useCallback(async () => {
    setLoadingUser(true);
    try {
      const res = await API.get("/api/user/me");
      const u = normalize(res.data);
      setUser(u || null);
      return u || null;
    } catch (err) {
      setUser(null);
      return null;
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await API.get("/api/user/me");
        if (!mounted) return;
        const u = normalize(res.data);
        setUser(u || null);
      } catch (err) {
        if (!mounted) return;
        setUser(null);
      } finally {
        if (mounted) setLoadingUser(false);
      }
    })();
    return () => { mounted = false };
  }, []);

  const logout = useCallback(async () => {
    try {
      await API.post("/api/auth/logout", {});
    } catch (err) {
      console.warn("Logout request failed:", err?.message || err);
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, refreshUser, loadingUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
