// src/pages/Setup.jsx
import React, { useEffect, useState } from 'react';
import { API } from '../api'; // <- use shared API instance
import { useAuth } from '../context/AuthContext';
import AvatarPicker from '../components/AvatarPicker';
import { useNavigate } from 'react-router-dom';

export default function Setup() {
  const { user, refreshUser, loadingUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    dob: '',
    phone: '',
    country: '',
    city: '',
    stylePreference: 'None',
    bio: '',
    preferences: {}
  });

  const [avatarValue, setAvatarValue] = useState({ avatar: '', avatarId: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loadingUser && !user) {
      navigate('/');
    } else if (user) {
      setForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        dob: user.dob ? new Date(user.dob).toISOString().slice(0,10) : '',
        phone: user.phone || '',
        country: user.country || '',
        city: user.city || '',
        stylePreference: user.stylePreference || 'None',
        bio: user.bio || '',
        preferences: user.preferences || {}
      });
      setAvatarValue({ avatar: user.avatar || '', avatarId: user.avatarId || '' });
    }
  }, [user, loadingUser, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(s => ({ ...s, [name]: value }));
  };

  const handleStylePref = (val) => setForm(s => ({ ...s, stylePreference: val }));

  const onAvatarChange = (val) => {
    setAvatarValue(val);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        dob: form.dob || undefined,
        phone: form.phone,
        country: form.country,
        city: form.city,
        stylePreference: form.stylePreference,
        bio: form.bio,
        preferences: form.preferences
      };

      // include avatarId if set (filename)
      if (avatarValue?.avatarId) payload.avatarId = avatarValue.avatarId;
      if (avatarValue?.avatar && avatarValue.avatar.startsWith('/uploads')) payload.avatar = avatarValue.avatar;

      // use shared API instance (ensures baseURL + withCredentials are consistent)
      await API.put('/api/user/me', payload);

      if (refreshUser) await refreshUser();
      alert('Profile saved');
      navigate('/profile');
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loadingUser) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex flex-col">
      <main className="flex-1 flex items-start justify-center px-6 py-12">
        <div className="w-full max-w-[1100px] grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          <div className="p-8 lg:pl-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-6">Set up your User account</h2>

            <form className="space-y-6" onSubmit={onSubmit}>
              <div>
                <label className="block text-sm font-medium mb-2">First Name *</label>
                <input name="firstName" value={form.firstName} onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Last Name</label>
                <input name="lastName" value={form.lastName} onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Profile Picture</label>
                {/* pass refreshUser so AvatarPicker can refresh auth context after immediate save */}
                <AvatarPicker value={avatarValue} onChange={onAvatarChange} refreshUser={refreshUser} />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Date of Birth</label>
                <input name="dob" type="date" value={form.dob} onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Style Preference*</label>
                <div className="flex items-center gap-6 mt-2">
                  {['Men','Women','Both'].map(p => (
                    <label key={p} className="flex items-center gap-2 text-sm">
                      <input type="radio" name="style" checked={form.stylePreference===p} onChange={() => handleStylePref(p)} className="w-4 h-4" />
                      {p}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Phone Number</label>
                <input name="phone" value={form.phone} onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Country *</label>
                  <input name="country" value={form.country} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">City</label>
                  <input name="city" value={form.city} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300" />
                </div>
              </div>

              <div className="mt-6 flex justify-center">
                <button type="submit" disabled={saving} className="w-full md:w-2/3 py-4 rounded-full bg-black text-white font-semibold">
                  {saving ? 'Saving…' : 'Continue'}
                </button>
              </div>
            </form>
          </div>

          <div className="flex items-start justify-center">
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-transparent w-full max-w-[420px]">
              <img src="/src/assets/heroin.svg" alt="hero" className="w-full h-full object-cover rounded-2xl" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
