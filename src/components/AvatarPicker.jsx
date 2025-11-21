// src/components/AvatarPicker.jsx
import React, { useState, useEffect } from "react";
import { API } from "../api"; // use shared API instance

const PRESET = [
  "boy.png","gamer.png","girl.png","man1.png","man.png",
  "profile.png","rabbit.png","woman1.png","woman2.png","woman.png"
];

export default function AvatarPicker({ value = {}, onChange, refreshUser }) {
  const [open, setOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (value?.avatarId) {
      const idx = PRESET.findIndex(p => p === value.avatarId);
      setSelectedIndex(idx);
    } else {
      setSelectedIndex(-1);
    }
  }, [value]);

  const openModal = () => setOpen(true);
  const closeModal = () => setOpen(false);

  const onSelect = async () => {
    if (selectedIndex < 0) {
      closeModal();
      return;
    }
    const file = PRESET[selectedIndex];

    try {
      setSaving(true);
      await API.put(
        "/api/user/me",
        { avatarId: file }
      );

      onChange && onChange({ avatarId: file, avatar: "" });

      if (typeof refreshUser === "function") {
        try {
          await refreshUser();
        } catch (e) {
          console.warn("refreshUser failed after avatar update:", e);
        }
      }

      closeModal();
    } catch (err) {
      console.error("Failed to save avatarId", err);
      alert(err?.response?.data?.message || "Failed to save avatar");
    } finally {
      setSaving(false);
    }
  };

  const previewSrc = value?.avatar
    ? (value.avatar.startsWith("/") ? `${window.location.origin}${value.avatar}` : value.avatar)
    : (value?.avatarId ? `/avatars/${value.avatarId}` : null);

  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gray-200 bg-white flex items-center justify-center">
          {previewSrc ? (
            <img src={previewSrc} alt="avatar" className="w-full h-full object-cover" />
          ) : (
            <div className="text-gray-400">No avatar</div>
          )}
        </div>

        <button
          type="button"
          onClick={openModal}
          className="px-4 py-2 rounded-xl border border-gray-300 bg-white text-sm flex items-center gap-2"
        >
          Select Profile Picture
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={closeModal} />
          <div className="relative bg-white rounded-lg shadow-2xl w-[360px] p-4 z-50">
            <h3 className="text-lg font-semibold mb-4">Choose an avatar</h3>

            <div className="grid grid-cols-5 gap-3">
              {PRESET.map((p, i) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedIndex(i)}
                  className={`w-12 h-12 rounded-full overflow-hidden border-2 ${selectedIndex === i ? "border-indigo-500 ring-2 ring-indigo-300" : "border-gray-200"}`}
                >
                  <img src={`/avatars/${p}`} alt={p} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            <div className="mt-4 flex justify-center">
              <button onClick={onSelect} disabled={saving} className="px-6 py-2 rounded-lg border border-gray-300 disabled:opacity-50">
                {saving ? "Saving…" : "Select"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
