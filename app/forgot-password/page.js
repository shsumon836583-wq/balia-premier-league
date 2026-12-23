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
      const response = await fetch("/api/player-password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone_number: cleanPhone,
          new_password: password,
        }),
      });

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

  return (
    <main className="reset-page">
      <div className="glow glow-one"></div>
      <div className="glow glow-two"></div>

      <div className="reset-card">

        {/* TOP BACK BUTTON */}
        <div className="top-back-area">
          <Link href="/player-login" className="top-back-btn">
            ← BACK
          </Link>
        </div>

        <div className="gold-line"></div>

        <div className="reset-content">
          <div className="logo-box">
            <span>🏆</span>
            <strong>BPL</strong>
          </div>

          <h1>BPL PLAYER</h1>
          <h2>PASSWORD RESET</h2>

          <div className="title-line"></div>

          <p className="subtitle">
            Reset your account password securely
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>REGISTERED PHONE NUMBER</label>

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
              />
            </div>

            <div className="form-group">
              <label>NEW PASSWORD</label>

              <div className="password-wrap">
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
                />

                <button
                  type="button"
                  className="show-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>CONFIRM NEW PASSWORD</label>

              <div className="password-wrap">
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
                />

                <button
                  type="button"
                  className="show-btn"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? "HIDE" : "SHOW"}
                </button>
              </div>

              {confirmPassword && (
                <p
                  className={
                    password === confirmPassword
                      ? "match success-text"
                      : "match error-text"
                  }
                >
                  {password === confirmPassword
                    ? "✓ Password matched"
                    : "✕ Password does not match"}
                </p>
              )}
            </div>

            {error && (
              <div className="alert error-alert">
                ⚠️ {error}
              </div>
            )}

            {message && (
              <div className="alert success-alert">
                ✅ {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="submit-btn"
            >
              {loading
                ? "SENDING REQUEST..."
                : "SUBMIT RESET REQUEST"}
            </button>
          </form>

          {/* NO BOTTOM BACK BUTTON */}

          <div className="footer">
            <strong>BALIA PREMIER LEAGUE</strong>
            <span>OFFICIAL eFOOTBALL TOURNAMENT</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .reset-page {
          min-height: 100vh;
          width: 100%;
          padding: 30px 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(circle at 50% 5%, #49350c 0%, transparent 38%),
            linear-gradient(145deg, #090b10, #030405 75%);
          color: #fff;
          font-family: Arial, sans-serif;
        }

        .glow {
          position: absolute;
          width: 230px;
          height: 230px;
          border-radius: 50%;
          background: rgba(234, 179, 8, 0.12);
          filter: blur(85px);
          pointer-events: none;
        }

        .glow-one {
          top: -100px;
          left: -80px;
        }

        .glow-two {
          bottom: -100px;
          right: -80px;
        }

        .reset-card {
          width: 100%;
          max-width: 440px;
          position: relative;
          z-index: 1;
          overflow: hidden;
          border: 1px solid rgba(234, 179, 8, 0.55);
          border-radius: 22px;
          background: rgba(15, 19, 28, 0.97);
          box-shadow: 0 0 45px rgba(234, 179, 8, 0.13);
        }

        .top-back-area {
          padding: 15px 20px 12px;
          display: flex;
          justify-content: flex-start;
        }

        .top-back-btn {
          min-width: 105px;
          min-height: 39px;
          padding: 0 16px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(234, 179, 8, 0.55);
          border-radius: 9px;
          background: rgba(234, 179, 8, 0.09);
          color: #ffd34e;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
          text-decoration: none;
          transition: 0.2s;
        }

        .top-back-btn:hover {
          background: rgba(234, 179, 8, 0.18);
        }

        .gold-line {
          height: 5px;
          background: linear-gradient(
            90deg,
            #9b6900,
            #fff0a0,
            #d99b00,
            #fff0a0,
            #9b6900
          );
        }

        .reset-content {
          padding: 30px 25px;
          text-align: center;
        }

        .logo-box {
          width: 76px;
          height: 76px;
          margin: 0 auto 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border: 1px solid #d9a928;
          border-radius: 18px;
          background: linear-gradient(145deg, #30240c, #15120a);
          box-shadow: 0 0 20px rgba(234, 179, 8, 0.15);
        }

        .logo-box span {
          font-size: 23px;
        }

        .logo-box strong {
          color: #ffd45c;
          font-size: 17px;
          letter-spacing: 3px;
        }

        h1 {
          margin: 0;
          color: #ffd45c;
          font-size: 27px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        h2 {
          margin: 9px 0 0;
          color: white;
          font-size: 20px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .title-line {
          width: 65px;
          height: 4px;
          margin: 15px auto;
          border-radius: 5px;
          background: #eab308;
        }

        .subtitle {
          margin: 0 0 26px;
          color: #9299a7;
          font-size: 12px;
        }

        .form-group {
          margin-bottom: 19px;
          text-align: left;
        }

        label {
          display: block;
          margin-bottom: 9px;
          color: #e8e8e8;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        input {
          width: 100%;
          min-width: 0;
          height: 51px;
          padding: 0 14px;
          border: 1px solid rgba(234, 179, 8, 0.32);
          border-radius: 11px;
          outline: none;
          background: #080b12;
          color: white;
          font-size: 15px;
          transition: 0.2s;
        }

        input::placeholder {
          color: #737987;
        }

        input:focus {
          border-color: #facc15;
          box-shadow: 0 0 0 3px rgba(250, 204, 21, 0.12);
        }

        .password-wrap {
          display: flex;
          position: relative;
          align-items: center;
        }

        .password-wrap input {
          padding-right: 75px;
        }

        .show-btn {
          position: absolute;
          right: 9px;
          border: 0;
          background: transparent;
          color: #ffd34e;
          font-size: 12px;
          font-weight: 900;
          cursor: pointer;
        }

        .match {
          margin: 8px 0 0;
          font-size: 12px;
          font-weight: bold;
        }

        .success-text {
          color: #4ade80;
        }

        .error-text {
          color: #f87171;
        }

        .alert {
          margin: 14px 0;
          padding: 13px;
          border-radius: 10px;
          font-size: 13px;
          line-height: 1.6;
          text-align: left;
          overflow-wrap: anywhere;
        }

        .error-alert {
          border: 1px solid rgba(248, 113, 113, 0.4);
          background: rgba(239, 68, 68, 0.1);
          color: #fca5a5;
        }

        .success-alert {
          border: 1px solid rgba(74, 222, 128, 0.4);
          background: rgba(34, 197, 94, 0.1);
          color: #86efac;
        }

        .submit-btn {
          width: 100%;
          min-height: 53px;
          margin-top: 5px;
          border: 0;
          border-radius: 11px;
          background: linear-gradient(100deg, #d99b08, #ffe17b, #d99b08);
          color: #111;
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 0.7px;
          cursor: pointer;
          box-shadow: 0 5px 18px rgba(234, 179, 8, 0.18);
          transition: 0.2s;
        }

        .submit-btn:hover {
          filter: brightness(1.1);
          transform: translateY(-1px);
        }

        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .footer {
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-top: 27px;
          padding-top: 19px;
          border-top: 1px solid #292d36;
        }

        .footer strong {
          color: #d9a928;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .footer span {
          color: #727987;
          font-size: 9px;
          letter-spacing: 1.2px;
        }

        @media (max-width: 380px) {
          .reset-content {
            padding: 25px 17px;
          }

          h1 {
            font-size: 23px;
          }

          h2 {
            font-size: 18px;
          }
        }
      `}</style>
    </main>
  );
}
