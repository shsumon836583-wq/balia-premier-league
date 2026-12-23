
"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    const cleanPhone = phone.replace(/[\s-]/g, "");

    if (!/^(\+880|880|0)?1[3-9]\d{8}$/.test(cleanPhone)) {
      setError("সঠিক বাংলাদেশি ফোন নম্বর লিখুন।");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password কমপক্ষে ৮ এবং সর্বোচ্চ ৭২ অক্ষরের হতে হবে।");
      return;
    }

    if (password !== confirmPassword) {
      setError("দুটি Password মিলছে না। আবার লিখুন।");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/player-password-reset/request",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phone_number: cleanPhone,
            new_password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Request পাঠানো যায়নি।");
      }

      setMessage(
        data.message ||
          "আপনার Password Reset Request গ্রহণ করা হয়েছে। Admin Approve করলে নতুন Password কার্যকর হবে।"
      );

      setPhone("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    "w-full rounded-xl border border-yellow-500/30 bg-[#080b12] py-4 pl-4 pr-14 text-white outline-none transition placeholder:text-gray-600 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05070c] px-4 py-8">

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#3b2b08_0%,#11100b_30%,#05070c_75%)]" />
      <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-yellow-500/10 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-yellow-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-yellow-500/40 bg-[#10141d]/95 shadow-[0_0_45px_rgba(234,179,8,0.12)]">

        <div className="h-1.5 w-full bg-gradient-to-r from-yellow-700 via-yellow-300 to-yellow-700" />

        <div className="p-6 sm:p-8">

          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-yellow-400/50 bg-gradient-to-br from-yellow-500/20 to-yellow-900/20 shadow-lg">
              <span className="text-3xl font-black italic text-yellow-400">
                BPL
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-wider text-yellow-400 sm:text-3xl">
              🏆 BPL PLAYER
            </h1>

            <h2 className="mt-2 text-xl font-black tracking-wider text-white">
              PASSWORD RESET
            </h2>

            <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-yellow-400" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Phone */}
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-200">
                REGISTERED PHONE NUMBER
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setError("");
                  setMessage("");
                }}
                placeholder="01XXXXXXXXX"
                required
                maxLength={14}
                autoComplete="tel"
                className={inputStyle}
              />
            </div>

            {/* New Password */}
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-200">
                NEW PASSWORD
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter new password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  className={inputStyle}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-yellow-400"
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-200">
                CONFIRM NEW PASSWORD
              </label>

              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Confirm new password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  className={inputStyle}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-yellow-400"
                >
                  {showConfirm ? "HIDE" : "SHOW"}
                </button>
              </div>

              {confirmPassword && (
                <p className={`mt-2 text-xs ${
                  password === confirmPassword
                    ? "text-green-400"
                    : "text-red-400"
                }`}>
                  {password === confirmPassword
                    ? "✓ Password matched"
                    : "✕ Password does not match"}
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm leading-6 text-red-400">
                ⚠️ {error}
              </div>
            )}

            {/* Success */}
            {message && (
              <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm leading-6 text-green-400">
                ✅ {message}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-yellow-500 via-yellow-300 to-yellow-500 py-4 text-base font-black tracking-wider text-black shadow-lg shadow-yellow-500/20 transition hover:scale-[1.02] hover:shadow-yellow-400/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {loading ? "SENDING REQUEST..." : "SUBMIT RESET REQUEST"}
            </button>
          </form>

          {/* Back to Player Login */}
          <Link
            href="/player-login"
            className="mt-6 flex w-full items-center justify-center rounded-xl border border-yellow-500/40 bg-yellow-500/5 py-3 text-sm font-bold text-yellow-400 transition hover:bg-yellow-500/10"
          >
            ← BACK TO PLAYER LOGIN
          </Link>

          {/* Back to Home */}
          <Link
            href="/"
            className="mt-3 flex w-full items-center justify-center rounded-xl border border-yellow-500/40 bg-yellow-500/5 py-3 text-sm font-bold text-yellow-400 transition hover:bg-yellow-500/10"
          >
            ← BACK TO HOME
          </Link>

          <div className="mt-8 border-t border-gray-800 pt-5 text-center">
            <p className="text-xs font-bold tracking-widest text-yellow-500/80">
              BALIA PREMIER LEAGUE
            </p>
            <p className="mt-2 text-[10px] tracking-wider text-gray-600">
              OFFICIAL eFOOTBALL TOURNAMENT
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}
