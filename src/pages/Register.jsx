// src/pages/Register.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from "yup";
import hero from "../assets/rightimg.svg";
import { API } from "../api"; // <-- use the shared API instance

/* Validation */
const schema = yup.object({
  name: yup.string().trim().required("Name is required"),
  email: yup.string().trim().email("Enter a valid email").required("Email is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  confirm: yup.string().oneOf([yup.ref('password'), null], "Passwords must match").required("Confirm your password"),
  agree: yup.boolean().oneOf([true], "You must accept terms")
}).required();

/* ---------------- PASSWORD RULE POPUP (absolute, animated) ---------------- */
function PasswordRules({ value }) {
  const rules = [
    { label: "At least 6 characters", valid: value.length >= 6 },
    { label: "Contains a number", valid: /\d/.test(value) },
    { label: "Contains a symbol", valid: /[!@#$%^&*(),.?\":{}|<>_]/.test(value) },
    { label: "Contains uppercase", valid: /[A-Z]/.test(value) },
  ];

  const allValid = rules.every(r => r.valid);
  const visible = value.length > 0 && !allValid;

  return (
    <div
      className={
        "absolute left-0 top-full w-[320px] z-50 mt-2 transform origin-top-left " +
        "transition-all duration-300 ease-out " +
        (visible
          ? "opacity-100 translate-y-2 scale-100 pointer-events-auto"
          : "opacity-0 -translate-y-1 scale-95 pointer-events-none")
      }
    >
      <div className="bg-white border rounded-lg p-3 shadow-lg">
        <div className="font-medium mb-2 text-sm text-gray-800">Password must include</div>
        <ul className="space-y-1">
          {rules.map((r, i) => (
            <li key={i} className="flex items-center gap-2 text-sm">
              <span className={`w-5 ${r.valid ? "text-green-500" : "text-red-500"}`}>
                {r.valid ? "✔" : "❌"}
              </span>
              <span className={r.valid ? "text-gray-800" : "text-red-500"}>
                {r.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- REGISTER PAGE ---------------- */
export default function Register() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", confirm: "", agree: false }
  });

  const passwordValue = watch("password");

  const onFormSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleSubmit(onSubmit)(e);
  };

  async function onSubmit(data) {
    setServerError("");
    setLoading(true);

    try {
      // use shared API instance (ensures baseURL + withCredentials are consistent)
      await API.post("/api/auth/register", {
        name: data.name,
        email: data.email,
        password: data.password,
      });

      navigate("/setup");
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Registration failed";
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

        {/* -------- LEFT FORM -------- */}
        <div className="relative z-10 w-[400px] px-6 py-6">
          <h1 className="text-2xl font-extrabold text-gray-900 text-center">
            Set up Your Cerope Account
          </h1>

          <form className="space-y-3" onSubmit={onFormSubmit} noValidate>

            {/* SERVER ERROR FIXED HEIGHT */}
            <div className="h-5">
              {serverError ? (
                <p className="text-sm text-red-600">{serverError}</p>
              ) : (
                <span>&nbsp;</span>
              )}
            </div>

            {/* NAME */}
            <div>
              <input
                {...register("name")}
                type="text"
                placeholder="Name"
                className={`w-full rounded-xl border px-6 py-2 focus:ring-2 ${
                  errors.name ? "border-red-400 focus:ring-red-100" : "border-gray-300 focus:ring-gray-200"
                }`}
              />
              <div className="h-5 text-sm text-red-500">{errors.name?.message ?? "\u00A0"}</div>
            </div>

            {/* EMAIL */}
            <div>
              <input
                {...register("email")}
                type="email"
                placeholder="Email Address"
                className={`w-full rounded-xl border px-6 py-2 focus:ring-2 ${
                  errors.email ? "border-red-400 focus:ring-red-100" : "border-gray-300 focus:ring-gray-200"
                }`}
              />
              <div className="h-5 text-sm text-red-500">{errors.email?.message ?? "\u00A0"}</div>
            </div>

            {/* PASSWORD */}
            <div className="relative">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className={`w-full rounded-xl border px-6 py-2 pr-12 focus:ring-2 ${
                  errors.password ? "border-red-400 focus:ring-red-100" : "border-gray-300 focus:ring-gray-200"
                }`}
              />

              {/* Eye */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-5.5 text-gray-600"
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>

              {/* Password Rules (absolute popup) */}
              <PasswordRules value={passwordValue} />

              <div className="h-5 text-sm text-red-500">{errors.password?.message ?? "\u00A0"}</div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="relative">
              <input
                {...register("confirm")}
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm Password"
                className={`w-full rounded-xl border px-6 py-2 pr-12 focus:ring-2 ${
                  errors.confirm ? "border-red-400 focus:ring-red-100" : "border-gray-300 focus:ring-gray-200"
                }`}
              />

              {/* Eye */}
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-5.5 text-gray-600"
              >
                {showConfirm ? "👁️" : "👁️‍🗨️"}
              </button>

              <div className="h-5 text-sm text-red-500">{errors.confirm?.message ?? "\u00A0"}</div>
            </div>

            {/* TERMS */}
            <div className="flex items-center">
              <Controller
                name="agree"
                control={control}
                render={({ field }) => (
                  <label className="inline-flex items-center space-x-3 cursor-pointer">
                    <input type="checkbox" {...field} checked={field.value} className="w-4 h-4" />
                    <span className="text-sm text-gray-600 whitespace-nowrap">
                      I agree to Cerope’s Terms of Service & Privacy Policy.
                    </span>
                  </label>
                )}
              />
            </div>

            <div className="h-5 text-sm text-red-500">{errors.agree?.message ?? "\u00A0"}</div>

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white text-lg font-medium rounded-full py-2 shadow-md hover:opacity-95 transition disabled:opacity-50"
            >
              {loading ? "Signing up…" : "Sign Up"}
            </button>

            <p className="text-gray-700">
              Already a member?
              <button type="button" onClick={() => navigate("/")} className="text-blue-600 underline ml-2">
                Sign in
              </button>
            </p>
          </form>
        </div>

        {/* -------- RIGHT IMAGE -------- */}
        <div className="rounded-2xl overflow-hidden shadow-2xl" style={{ width: 420 }}>
          <img src={hero} alt="hero" className="w-full h-full object-cover rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
