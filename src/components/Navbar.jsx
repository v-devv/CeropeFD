import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

// Navbar — does not redirect after logout, it simply calls the AuthContext logout
// and closes the menu. If you want post-logout navigation, add it where you call
// this component (or modify handleLogout to call navigate('/login')).

export default function Navbar() {
  const { user, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function onDocClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleAvatarClick = () => setOpen((v) => !v);

  const handleLogout = async () => {
    try {
      await logout(); // AuthContext handles API call + clearing user
    } catch (err) {
      console.warn("Logout failed:", err);
    } finally {
      setOpen(false);
    }
  };

  let avatarSrc = "/avatars/default.png";
  if (user) {
    if (user.avatar) {
      avatarSrc = user.avatar.startsWith("/")
        ? `${window.location.origin}${user.avatar}`
        : user.avatar;
    } else if (user.avatarId) {
      avatarSrc = `/avatars/${user.avatarId}`;
    }
  }

  return (
    <header className="rounded-full bg-white/95 h-[90px] shadow-lg px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <img src="/nav-logo.svg" alt="logo" className="w-[60px] h-[60px]" />
        <span className="text-[27px] font-semibold text-gray-800">Cerope</span>
      </div>

      <div className="flex items-center gap-4">
        <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-300 via-indigo-200 to-green-200 text-sm font-medium shadow-inner border border-transparent">
          Explore More ✨
        </button>

        <div className="relative" ref={menuRef}>
          <button
            onClick={handleAvatarClick}
            className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm"
          >
            <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover" />
          </button>

          {open && (
            <div className="absolute right-0 mt-3 w-40 bg-white rounded-lg shadow-lg border z-50">
              <div className="py-2">

                {user && (
                  <button
                    onClick={() => window.location.assign('/profile')}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
                  >
                    View Profile
                  </button>
                )}

                {user && (
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50"
                  >
                    Logout
                  </button>
                )}

                {!user && (
                  <p className="text-sm text-gray-400 px-4 py-2">
                    Not logged in
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
