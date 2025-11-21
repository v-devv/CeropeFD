// src/pages/Login.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import hero from "../assets/rightimg.svg";
import { useAuth } from "../context/AuthContext";
import { API } from "../api"; // <-- use the shared API instance

export default function Login() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit } = useForm({
    defaultValues: { email: "", password: "", remember: false },
  });

  const onFormSubmit = (e) => {
    e.preventDefault();
    handleSubmit(onSubmit)(e);
  };

  async function onSubmit(data) {
    setServerError("");
    setLoading(true);
    try {
      // server should respond with cookie (httpOnly) for session/JWT
      await API.post("/api/auth/login", { email: data.email, password: data.password });

      // Immediately refresh auth context so user is available without a page reload
      if (typeof refreshUser === "function") {
        try {
          await refreshUser();
        } catch (refreshErr) {
          // If refresh fails, fallback to reload (ensures cookie is picked up)
          console.warn("refreshUser failed after login:", refreshErr);
          window.location.reload();
        }
      } else {
        // If refreshUser isn't exposed, reload page to pick up session cookie
        window.location.reload();
      }

      // navigate to profile after refresh (if refreshUser uses navigation-safe approach)
      navigate("/profile");
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Login failed";
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div
        className="absolute w-[735px] h-[517px] inset-0 left-[330px] top-[145px] bg-center bg-cover pointer-events-none"
        style={{ backgroundImage: "url('/bg-image.png')", opacity: 0.12 }}
      />

      <div className="flex justify-center items-center gap-20 mt-8">
        {/* LEFT FORM */}
        <div className="relative z-10 w-[400px] px-6 py-6">
          <h1 className="text-2xl font-extrabold text-gray-900 text-center">Welcome Back to Cerope</h1>
          <p className="text-sm text-gray-500 text-center mb-6">Your personalized fashion journey awaits.</p>

          <form className="space-y-3" onSubmit={onFormSubmit} noValidate>
            {/* EMAIL */}
            <div>
              <input
                {...register("email")}
                name="email"
                type="email"
                placeholder="Email"
                className="w-full rounded-xl border px-6 py-3 focus:ring-2 border-gray-300 focus:ring-gray-200"
              />
            </div>

            {/* PASSWORD */}
            <div className="relative">
              <input
                {...register("password")}
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className={`w-full rounded-xl border px-6 py-3 pr-12 focus:ring-2 focus:ring-gray-200 ${
                  serverError ? "border-red-500" : "border-gray-300"
                }`}
                aria-invalid={!!serverError}
              />

              {/* Eye button */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 inset-y-0 flex items-center text-gray-600 px-2"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>

            {/* SERVER ERROR placed under PASSWORD (announced to screen readers) */}
            {serverError && (
              <div role="alert" aria-live="assertive" className="text-sm text-red-600 px-1">
                {serverError}
              </div>
            )}

            {/* small row: remember + forgot */}
            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex items-center gap-2 text-gray-600">
                <input {...register("remember")} type="checkbox" className="w-4 h-4" />
                Remember me
              </label>
              <button type="button" className="text-blue-600 underline text-sm" onClick={() => alert("Forgot password flow")}>
                Forgot Password?
              </button>
            </div>

            {/* Sign In */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white text-lg font-medium rounded-full py-3 shadow-md hover:opacity-95 transition disabled:opacity-50"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>

            {/* OR divider */}
            <div className="flex items-center gap-4">
              <hr className="flex-1 border-t border-gray-300" />
              <span className="text-sm text-gray-400">or</span>
              <hr className="flex-1 border-t border-gray-300" />
            </div>

            {/* Google */}
            <div>
              <button
                type="button"
                onClick={() => alert("Google signin")}
                className="w-full rounded-xl border px-4 py-3 flex items-center justify-center gap-3"
              >
                <span className="text-lg font-medium">G</span>
                <span>Google</span>
              </button>
            </div>

            <p className="text-gray-700 text-center">
              Don't have an account?{" "}
              <button type="button" onClick={() => navigate("/register")} className="text-blue-600 underline">
                Sign up
              </button>
            </p>
          </form>
        </div>

        {/* RIGHT IMAGE */}
        <div className="rounded-2xl overflow-hidden shadow-2xl" style={{ width: 420 }}>
          <img src={hero} alt="hero" className="w-full h-full object-cover rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
