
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
    <main className="min-h-screen bg-[#080d18] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-yellow-500/30 bg-[#111827] p-7 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-yellow-400">
            BPL
          </h1>

          <h2 className="mt-3 text-2xl font-bold text-white">
            Forgot Password?
          </h2>

          <p className="mt-3 text-sm leading-6 text-gray-400">
            আপনার রেজিস্টার করা মোবাইল নম্বর লিখে Password Reset Request পাঠান।
            Admin যাচাই করে আপনার নতুন Password সেট করবেন।
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-300">
              Registered Phone Number
            </label>

            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              required
              maxLength={14}
              className="w-full rounded-xl border border-gray-600 bg-[#080d18] px-4 py-3 text-white outline-none focus:border-yellow-400"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm leading-6 text-green-400">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-yellow-400 py-3 font-bold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "SENDING REQUEST..." : "SUBMIT REQUEST"}
          </button>
        </form>

        <div className="mt-7 text-center">
          <Link
            href="/player-login"
            className="text-sm font-semibold text-yellow-400 hover:text-yellow-300"
          >
            ← Back to Player Login
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          Balia Premier League • Player Support
        </p>
      </div>
    </main>
  );
}
