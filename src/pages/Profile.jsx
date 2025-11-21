// src/pages/Profile.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { API } from "../api"; // <-- use shared API instance

// helper for ISO → DD MM YYYY
const formatISODate = (iso) => {
  if (!iso) return { day: "", month: "", year: "" };
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { day: "", month: "", year: "" };
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: String(d.getMonth() + 1).padStart(2, "0"),
    year: String(d.getFullYear()),
  };
};

export default function Profile() {
  const { user, loadingUser, refreshUser } = useAuth();

  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  // form state (includes stylePreference)
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    stylePreference: "None",
    dobDay: "",
    dobMonth: "",
    dobYear: "",
    avatarId: null,
    avatar: null,
    _pickerOpen: false,
  });

  // avatar list
  const avatarOptions = [
    "boy.png",
    "gamer.png",
    "girl.png",
    "man1.png",
    "man.png",
    "profile.png",
    "rabbit.png",
    "woman1.png",
    "woman2.png",
    "woman.png",
  ];

  useEffect(() => {
    if (user) {
      const { day, month, year } = formatISODate(user.dob);

      setForm({
        firstName: user.firstName || user.name || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        stylePreference: user.stylePreference || "None",
        dobDay: day,
        dobMonth: month,
        dobYear: year,
        avatarId: user.avatarId || null,
        avatar: user.avatar || null,
        _pickerOpen: false,
      });
    }
  }, [user]);

  // ⭐ NEW CLEAN LOADER ⭐
  if (loadingUser)
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-gray-700">
          <div className="h-10 w-10 border-4 border-gray-300 border-t-black rounded-full animate-spin"></div>
          <p className="text-sm font-medium tracking-wide">Loading profile…</p>
        </div>
      </div>
    );

  if (!user) return <div className="p-8">Please login</div>;

  const buildSrc = (p) => {
    if (!p) return null;
    if (p.startsWith("/mnt") || p.startsWith("http")) return p;
    if (p.startsWith("/avatars/")) return p;
    return `/avatars/${p}`;
  };

  const avatarSrc = form.avatar
    ? buildSrc(form.avatar)
    : form.avatarId
    ? `/avatars/${form.avatarId}`
    : "";

  // generic onChange
  const onChange = (key) => (e) => {
    const val = e.target.value;
    if (["dobDay", "dobMonth"].includes(key)) {
      setForm((s) => ({ ...s, [key]: val.replace(/\D/g, "").slice(0, 2) }));
    } else if (key === "dobYear") {
      setForm((s) => ({ ...s, [key]: val.replace(/\D/g, "").slice(0, 4) }));
    } else {
      setForm((s) => ({ ...s, [key]: val }));
    }
  };

  const onSelectAvatar = (opt) => {
    if (!opt) return;
    if (opt.startsWith("/mnt") || opt.startsWith("http")) {
      setForm((s) => ({ ...s, avatar: opt, avatarId: null }));
    } else {
      setForm((s) => ({ ...s, avatarId: opt, avatar: null }));
    }
  };

  const handleSave = async () => {
    setMessage(null);
    setSaving(true);

    try {
      let dobPayload = null;
      if (form.dobYear && form.dobMonth && form.dobDay) {
        const dd = String(form.dobDay).padStart(2, "0");
        const mm = String(form.dobMonth).padStart(2, "0");
        dobPayload = `${form.dobYear}-${mm}-${dd}`;
      }

      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        stylePreference: form.stylePreference,
        dob: dobPayload,
      };

      if (form.avatarId) payload.avatarId = form.avatarId;
      if (form.avatar && (form.avatar.startsWith("/uploads") || form.avatar.startsWith("/mnt"))) {
        payload.avatar = form.avatar;
      }

      // use shared API instance (ensures baseURL + withCredentials are consistent)
      await API.put("/api/user/me", payload);

      if (refreshUser) await refreshUser();
      setMessage({ type: "success", text: "Profile updated successfully." });
      setEditMode(false);
    } catch (err) {
      console.error("Save error:", err);
      setMessage({ type: "error", text: "Failed to save profile." });
    } finally {
      setSaving(false);
    }
  };

  const revertToUser = () => {
    const { day, month, year } = formatISODate(user.dob);
    setForm({
      firstName: user.firstName || user.name || "",
      lastName: user.lastName || "",
      email: user.email || "",
      phone: user.phone || "",
      stylePreference: user.stylePreference || "None",
      dobDay: day,
      dobMonth: month,
      dobYear: year,
      avatarId: user.avatarId || null,
      avatar: user.avatar || null,
      _pickerOpen: false,
    });
    setEditMode(false);
    setMessage(null);
  };

  return (
    <div className="mt-10 m-auto w-[1391px]">
      <h1 className="text-3xl pl-10 font-bold mb-4">Profile</h1>

      <div className="bg-white rounded-2xl p-6 border border-gray-300/100 shadow-[0_0_25px_-5px_rgba(0,0,0,0.1)]">
        <div className="flex justify-between items-start mt-4 mb-2">
          <h2 className="text-xl font-semibold">Personal Details</h2>

          {!editMode ? (
            <button onClick={() => setEditMode(true)} className="px-10 py-1.5 rounded-lg border hover:bg-gray-50 flex items-center gap-2">
              ✎ Edit
            </button>
          ) : (
            <div className="flex gap-3">
              <button onClick={revertToUser} className="px-4 py-2 rounded-lg border hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-lg bg-black text-white">
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          )}
        </div>

        <div className="bg-gray-100 rounded-2xl p-8 m-auto w-[1304px] border flex gap-10 border-gray-300/100 shadow-[0_0_25px_-5px_rgba(0,0,0,0.1)]">
          {/* left form */}
          <div className="flex-1 grid grid-cols-2 gap-5">
            <div>
              <label className="text-sm text-gray-700">First Name</label>
              <input value={form.firstName} onChange={onChange("firstName")} disabled={!editMode}
                className={`w-full mt-1 px-4 py-2 rounded-lg border ${editMode ? "bg-white" : "bg-transparent"}`} />
            </div>

            <div>
              <label className="text-sm text-gray-700">Last Name</label>
              <input value={form.lastName} onChange={onChange("lastName")} disabled={!editMode}
                className={`w-full mt-1 px-4 py-2 rounded-lg border ${editMode ? "bg-white" : "bg-transparent"}`} />
            </div>

            <div>
              <label className="text-sm text-gray-700">Email ID</label>
              <input value={form.email} disabled className="w-full mt-1 px-4 py-2 rounded-lg border bg-gray-200" />
            </div>

            <div>
              <label className="text-sm text-gray-700">Number</label>
              <input value={form.phone} onChange={onChange("phone")} disabled={!editMode}
                className={`w-full mt-1 px-4 py-2 rounded-lg border ${editMode ? "bg-white" : "bg-transparent"}`} />
            </div>

            {/* Gender & DOB */}
            <div className="col-span-2 grid grid-cols-2 items-center gap-6 mt-2">
              {/* Gender (stylePreference actually) */}
              <div>
                <label className="text-sm text-gray-700">Gender</label>
                <div className="flex gap-6 mt-2 items-center text-sm text-gray-600">
                  <label className="flex items-center gap-2">
                    <input type="radio" name="stylePreference" value="Men" checked={form.stylePreference === "Men"} onChange={onChange("stylePreference")} disabled={!editMode} />
                    Men
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="stylePreference" value="Women" checked={form.stylePreference === "Women"} onChange={onChange("stylePreference")} disabled={!editMode} />
                    Women
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="stylePreference" value="Both" checked={form.stylePreference === "Both"} onChange={onChange("stylePreference")} disabled={!editMode} />
                    Both
                  </label>
                </div>
              </div>

              {/* DOB */}
              <div>
                <label className="text-sm text-gray-700">DOB</label>
                <div className="flex gap-3 mt-2 items-center">
                  <input value={form.dobDay} onChange={onChange("dobDay")} disabled={!editMode} placeholder="DD"
                    className={`w-16 px-3 py-2 rounded-lg border ${editMode ? "bg-white" : "bg-transparent"}`} />
                  <input value={form.dobMonth} onChange={onChange("dobMonth")} disabled={!editMode} placeholder="MM"
                    className={`w-16 px-3 py-2 rounded-lg border ${editMode ? "bg-white" : "bg-transparent"}`} />
                  <input value={form.dobYear} onChange={onChange("dobYear")} disabled={!editMode} placeholder="YYYY"
                    className={`w-20 px-3 py-2 rounded-lg border ${editMode ? "bg-white" : "bg-transparent"}`} />
                </div>
              </div>
            </div>
          </div>

          {/* right avatar */}
          <div className="flex flex-col items-center w-[260px]">
            <div className="w-40 h-40 rounded-full ring-8 ring-yellow-100 overflow-hidden mb-4 flex items-center justify-center bg-white">
              <img src={avatarSrc} alt="profile" className="w-full h-full object-cover" />
            </div>

            <div className="w-full relative">
              <button onClick={() => editMode && setForm((s) => ({ ...s, _pickerOpen: !s._pickerOpen }))} className={`w-full border rounded-lg px-4 py-2 bg-white flex justify-between ${!editMode && "opacity-60 cursor-not-allowed"}`}>
                Change Profile Picture <span>▾</span>
              </button>

              {form._pickerOpen && editMode && (
                <div className="absolute w-full mt-2 bg-white border rounded-xl shadow-lg p-4 z-50">
                  <div className="grid grid-cols-5 gap-3 mb-4">
                    {avatarOptions.map((a, i) => (
                      <button key={i} onClick={() => onSelectAvatar(a)} className={`w-12 h-12 rounded-full overflow-hidden border-2 ${form.avatarId === a || form.avatar === a ? "border-black" : "border-gray-300"}`}>
                        <img src={buildSrc(a)} className="w-full h-full object-cover" alt={`avatar-${i}`} />
                      </button>
                    ))}
                  </div>

                  <button onClick={() => setForm((s) => ({ ...s, _pickerOpen: false }))} className="w-full py-2 bg-black text-white rounded-lg">
                    Select
                  </button>
                </div>
              )}
            </div>

            {message && <p className={`mt-4 text-sm ${message.type === "error" ? "text-red-600" : "text-green-600"}`}>{message.text}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
