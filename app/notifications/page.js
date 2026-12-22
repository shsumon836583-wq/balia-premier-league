
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadNotifications() {
      try {
        const response = await fetch("/api/public-notifications", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "নোটিফিকেশন লোড করা যায়নি");
        }

        setNotifications(
          Array.isArray(data.notifications) ? data.notifications : []
        );
      } catch (err) {
        setError(err.message || "কিছু সমস্যা হয়েছে");
      } finally {
        setLoading(false);
      }
    }

    loadNotifications();
  }, []);

  return (
    <main className="min-h-screen bg-[#080808] text-white px-4 py-6">
      <div className="max-w-3xl mx-auto">

        <Link
          href="/"
          className="inline-block text-yellow-400 mb-6 font-semibold"
        >
          ← Back to Home
        </Link>

        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🔔</div>
          <h1 className="text-3xl font-extrabold text-yellow-400">
            PUBLIC NOTIFICATIONS
          </h1>
          <p className="text-gray-400 mt-2">
            Balia Premier League - Official Announcements
          </p>
        </div>

        <div className="border border-yellow-500/40 rounded-xl p-4 mb-6 bg-[#151515]">
          <h2 className="text-yellow-400 font-bold text-lg">
            📢 Latest Announcements
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            টুর্নামেন্টের সকল গুরুত্বপূর্ণ ঘোষণা এখানে প্রকাশ করা হবে।
          </p>
        </div>

        {loading && (
          <div className="text-center py-12 text-yellow-400">
            নোটিফিকেশন লোড হচ্ছে...
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-8 border border-red-500/40 rounded-xl bg-[#151515]">
            <p className="text-red-400">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 bg-yellow-500 text-black px-5 py-2 rounded-lg font-bold"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && notifications.length === 0 && (
          <div className="text-center py-12 border border-yellow-500/20 rounded-xl bg-[#151515]">
            <div className="text-4xl mb-3">📭</div>
            <h3 className="text-xl font-bold text-yellow-400">
              No Notifications Yet
            </h3>
            <p className="text-gray-400 mt-2">
              নতুন কোনো Public Notification প্রকাশ করা হয়নি।
            </p>
          </div>
        )}

        {!loading && !error && notifications.map((item) => (
          <article
            key={item.id}
            className="bg-[#151515] border border-yellow-500/30 rounded-xl p-5 mb-4 shadow-lg"
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-bold bg-yellow-500 text-black px-3 py-1 rounded-full">
                📢 PUBLIC NOTICE
              </span>
              <span className="text-xs text-gray-500">
                {item.created_at
                  ? new Date(item.created_at).toLocaleDateString("bn-BD")
                  : ""}
              </span>
            </div>

            <h2 className="text-xl font-bold text-yellow-400 mb-3">
              {item.title}
            </h2>

            <p className="text-gray-300 whitespace-pre-wrap leading-7">
              {item.message}
            </p>
          </article>
        ))}

        <div className="text-center text-gray-600 text-xs mt-10">
          © 2026 Balia Premier League
        </div>

      </div>
    </main>
  );
}
