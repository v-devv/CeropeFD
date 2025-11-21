import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { API } from "../api"; 

export default function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState(false);

  useEffect(() => {
    let mounted = true;

    API.get("/api/user/me")
      .then(() => {
        if (mounted) setAuth(true);
      })
      .catch(() => {
        if (mounted) setAuth(false);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false };
  }, []);

  if (loading)
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-gray-700">
          <div className="h-8 w-8 border-4 border-gray-300 border-t-black rounded-full animate-spin"></div>
          <p className="text-sm">Checking authentication…</p>
        </div>
      </div>
    );

  if (!auth) return <Navigate to="/" replace />;

  return children;
}
