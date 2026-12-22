"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!phone.trim()) {
      setError("আপনার রেজিস্টার করা ফোন নম্বর লিখুন।");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/player-password-reset/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone_number: phone.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Request পাঠানো যায়নি।");
      }

      setMessage(
        data.message ||
          "আপনার Password Reset Request গ্রহণ করা হয়েছে। Admin যাচাই করে ব্যবস্থা নেবেন।"
      );
      setPhone("");
    } catch (err) {
      setError(err.message || "সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080b14] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="bg-[#111827] border border-yellow-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="text-center mb-7">
            <h1 className="text-3xl font-black text-yellow-400">
              BPL
            </h1>

            <h2 className="text-xl font-bold text-white mt-3">
              FORGOT PASSWORD?
            </h2>

            <p className="text-gray-400 text-sm mt-3 leading-6">
              আপনার রেজিস্টার করা ফোন নম্বর দিয়ে Password Reset Request পাঠান।
              Admin যাচাই করে আপনার Password Reset করে দেবেন।
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Registered Phone Number
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="আপনার রেজিস্টার করা ফোন নম্বর"
                className="w-full bg-[#080b14] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-yellow-400"
                required
                disabled={loading}
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">
                {error}
              </div>
            )}

            {message && (
              <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg p-3 text-sm leading-6">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 text-black font-black py-3 rounded-xl transition"
            >
              {loading ? "SENDING REQUEST..." : "SEND RESET REQUEST"}
            </button>
          </form>

          <button
            onClick={() => router.push("/player-login")}
            className="w-full mt-5 text-gray-400 hover:text-yellow-400 text-sm font-semibold"
          >
            ← BACK TO PLAYER LOGIN
          </button>

          <p className="text-center text-gray-600 text-xs mt-7">
            Balia Premier League • Player Account Recovery
          </p>
        </div>
      </div>
    </main>
  );
}
