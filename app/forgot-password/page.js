"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [phone, setPhone] = useState("");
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
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Request পাঠানো যায়নি।");
      }

      setMessage(
        data.message ||
          "আপনার Request গ্রহণ করা হয়েছে। Admin যাচাই করে ব্যবস্থা নেবেন।"
      );

      setPhone("");
    } catch (err) {
      setError(err.message || "সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070c] px-4 py-10 flex items-center justify-center">

      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#3b2b08_0%,#11100b_30%,#05070c_75%)]" />

      <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-yellow-500/10 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-yellow-500/10 blur-3xl" />

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-yellow-500/40 bg-[#10141d]/95 shadow-[0_0_45px_rgba(234,179,8,0.12)]">

        {/* Top Gold Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-yellow-700 via-yellow-300 to-yellow-700" />

        <div className="p-6 sm:p-8">

          {/* Header */}
          <div className="mb-8 text-center">

            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-yellow-400/50 bg-gradient-to-br from-yellow-500/20 to-yellow-900/20 shadow-[0_0_25px_rgba(234,179,8,0.15)]">
              <span className="text-3xl font-black italic text-yellow-400">
                BPL
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-wider text-yellow-400">
              FORGOT PASSWORD
            </h1>

            <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-yellow-400" />

            <p className="mt-5 text-sm leading-7 text-gray-400">
              আপনার Player Account-এর Password ভুলে গেছেন?
              চিন্তা করবেন না। নিচে আপনার Registered Mobile Number
              দিয়ে Password Reset Request পাঠান।
            </p>
          </div>

          {/* Information */}
          <div className="mb-6 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
            <div className="flex items-start gap-3">
              <span className="text-xl">🔐</span>

              <div>
                <h3 className="text-sm font-bold text-yellow-400">
                  Password Recovery
                </h3>

                <p className="mt-1 text-xs leading-6 text-gray-400">
                  Admin আপনার Account যাচাই করে নতুন Password
                  সেট করবেন। কোনো SMS OTP প্রয়োজন নেই।
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-bold text-gray-200">
                REGISTERED MOBILE NUMBER
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">
                  📱
                </span>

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
                  className="w-full rounded-xl border border-gray-700 bg-[#080b12] py-4 pl-12 pr-4 text-base font-semibold tracking-wider text-white outline-none transition placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-600 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20"
                />
              </div>

              <p className="mt-2 text-xs text-gray-500">
                আপনার Registration-এর সময় ব্যবহৃত নম্বরটি দিন।
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm leading-6 text-red-400">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Success */}
            {message && (
              <div className="flex items-start gap-2 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm leading-6 text-green-400">
                <span>✅</span>
                <span>{message}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-yellow-500 via-yellow-300 to-yellow-500 py-4 text-sm font-black tracking-wider text-black shadow-lg shadow-yellow-500/20 transition duration-300 hover:scale-[1.02] hover:shadow-yellow-400/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                  SENDING REQUEST...
                </>
              ) : (
                <>
                  🔓 SUBMIT RESET REQUEST
                </>
              )}
            </button>
          </form>

          {/* Back Login */}
          <div className="mt-7">
            <Link
              href="/player-login"
              className="flex w-full items-center justify-center rounded-xl border border-yellow-500/30 bg-yellow-500/5 py-3 text-sm font-bold text-yellow-400 transition hover:border-yellow-400 hover:bg-yellow-500/10"
            >
              ← BACK TO PLAYER LOGIN
            </Link>
          </div>

          {/* Footer */}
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
