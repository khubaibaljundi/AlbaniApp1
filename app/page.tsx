"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useAuth } from "@/lib/auth-context";
import { santriData, stafData } from "@/lib/mock-data";


// ====== Login Page ======

export default function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(true);

  // Form state
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  // Splash screen effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (!isLoading && user && !showSplash) {
      router.push("/dashboard");
    }
  }, [user, isLoading, router, showSplash]);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    // Search staff first (admins/pengajar/keasramaan)
    const matchedStaf = stafData.find(
      (u) => u.email === email && u.password === password
    );
    if (matchedStaf) {
      const role = matchedStaf.kategori.toLowerCase().includes("pengajar") ? "guru" : "admin";
      login({ id: matchedStaf.id, nama: matchedStaf.nama, email: matchedStaf.email, role });
      router.push("/dashboard");
      return;
    }
    // Search santri (wali access)
    const matchedSantri = santriData.find(
      (u) => u.email === email && u.password === password
    );
    if (matchedSantri) {
      login({ id: matchedSantri.id, nama: matchedSantri.nama, email: matchedSantri.email, role: "wali" });
      router.push("/dashboard");
      return;
    }
    alert("Email atau password salah. Silakan coba lagi.");
  };


  if (showSplash) {
    return (
      <div style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "#3365a8",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        animation: "fadeOut 0.5s ease-in-out 2s forwards"
      }}>
        <style jsx>{`
          @keyframes fadeOut {
            0% { opacity: 1; }
            100% { opacity: 0; pointer-events: none; }
          }
        `}</style>
        <Image 
          src="/splash-layout.svg" 
          alt="AlbaniApp Splash" 
          fill
          style={{ objectFit: "cover" }}
          priority
        />
      </div>
    );
  }

  // Show nothing while checking auth or redirecting
  if (isLoading || user) {
    return null;
  }

  return (
    <div className="albanlogin-page">
      <style jsx>{`
        .albanlogin-page {
          min-height: 100vh;
          min-height: 100dvh;
          background-color: #3365a8;
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
          animation: albanlogin-fadein 0.6s ease-out;
        }
        @keyframes albanlogin-fadein {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* ---- Top Section (Blue with logo) ---- */
        .albanlogin-top {
          flex: 0 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 24px 48px;
          position: relative;
          z-index: 1;
        }

        .albanlogin-logo-wrap {
          width: 180px;
          height: 180px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
          animation: albanlogin-logopulse 3s ease-in-out infinite;
        }
        @keyframes albanlogin-logopulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.03); }
        }

        .albanlogin-app-name {
          font-size: 32px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: -0.5px;
          margin: 0;
          text-align: center;
        }

        /* ---- Bottom Section (White card) ---- */
        .albanlogin-bottom {
          flex: 1;
          background: #ffffff;
          border-radius: 32px 32px 0 0;
          padding: 40px 28px 32px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 -8px 40px rgba(0,0,0,0.08);
          animation: albanlogin-slideup 0.7s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes albanlogin-slideup {
          from { transform: translateY(40px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .albanlogin-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
          width: 100%;
          max-width: 400px;
          margin: 0 auto;
        }

        .albanlogin-input-group {
          position: relative;
        }

        .albanlogin-input {
          width: 100%;
          padding: 14px 18px;
          border: none;
          border-radius: 12px;
          background: #f0f2f5;
          font-size: 15px;
          font-family: inherit;
          color: #1a1a2e;
          outline: none;
          transition: all 0.25s ease;
          box-sizing: border-box;
        }
        .albanlogin-input::placeholder {
          color: #9ca3af;
          font-weight: 400;
        }
        .albanlogin-input:focus {
          background: #e8edf4;
          box-shadow: 0 0 0 2px #3365a833;
        }

        .albanlogin-btn {
          width: 100%;
          padding: 15px;
          border: none;
          border-radius: 14px;
          background: #7b9fd4;
          color: #ffffff;
          font-size: 17px;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
          letter-spacing: 0.3px;
          margin-top: 10px;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .albanlogin-btn:hover {
          background: #6990c7;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(51,101,168,0.3);
        }
        .albanlogin-btn:active {
          transform: translateY(0);
          box-shadow: 0 2px 8px rgba(51,101,168,0.2);
        }

        /* Desktop styles */
        @media (min-width: 600px) {
          .albanlogin-page {
            align-items: center;
            justify-content: center;
            padding: 24px;
          }
          .albanlogin-top {
            padding: 48px 24px 36px;
          }
          .albanlogin-bottom {
            border-radius: 32px;
            max-width: 420px;
            flex: none;
            padding: 36px 32px 28px;
          }
          .albanlogin-wrapper {
            max-width: 420px;
            width: 100%;
            border-radius: 32px;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0,0,0,0.25);
          }
        }
      `}</style>

      {/* Wrapper for desktop card */}
      <div className="albanlogin-wrapper" style={{ display: 'contents' }}>
        {/* Top blue section */}
        <div className="albanlogin-top">
          <div className="albanlogin-logo-wrap">
            {/* Islamic geometric pattern SVG inline */}
            <svg
              viewBox="268 497 274 274"
              width="180"
              height="180"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill="#6a96d1"
                fillOpacity="0.85"
                fillRule="evenodd"
                d="M 303.441406 612.699219 L 339.519531 612.699219 L 361.210938 634.390625 L 339.519531 656.042969 L 303.441406 656.042969 L 281.75 634.390625 Z M 470.476562 612.699219 L 506.59375 612.699219 L 528.246094 634.390625 L 506.59375 656.042969 L 470.476562 656.042969 L 448.820312 634.390625 Z M 466.625 603.390625 L 436 603.390625 L 436 572.765625 L 461.507812 547.222656 L 492.167969 547.222656 L 492.167969 577.878906 Z M 299.585938 603.390625 L 268.585938 634.390625 L 299.585938 665.355469 L 330.210938 665.355469 L 308.554688 687.042969 L 308.554688 730.832031 L 352.34375 730.832031 L 374.035156 709.175781 L 374.035156 739.800781 L 405 770.800781 L 436 739.800781 L 436 709.175781 L 457.652344 730.832031 L 501.476562 730.832031 L 501.476562 687.042969 L 479.785156 665.355469 L 510.445312 665.355469 L 541.410156 634.390625 L 510.445312 603.390625 L 479.785156 603.390625 L 501.476562 581.734375 L 501.476562 537.910156 L 457.652344 537.910156 L 436 559.601562 L 436 528.941406 L 405 497.976562 L 374.035156 528.941406 L 374.035156 559.601562 L 352.34375 537.910156 L 308.554688 537.910156 L 308.554688 581.734375 L 330.210938 603.390625 Z M 374.375 634.390625 L 352.683594 612.699219 L 383.34375 612.699219 L 383.34375 582.074219 L 405 603.730469 L 426.6875 582.074219 L 426.6875 612.699219 L 457.3125 612.699219 L 435.65625 634.390625 L 457.3125 656.042969 L 426.6875 656.042969 L 426.6875 686.703125 L 405 665.011719 L 383.34375 686.703125 L 383.34375 656.042969 L 352.683594 656.042969 Z M 343.375 603.390625 L 317.867188 577.878906 L 317.867188 547.222656 L 348.492188 547.222656 L 374.035156 572.765625 L 374.035156 603.390625 Z M 317.867188 690.898438 L 343.375 665.355469 L 374.035156 665.355469 L 374.035156 696.011719 L 348.492188 721.523438 L 317.867188 721.523438 Z M 383.34375 699.867188 L 405 678.175781 L 426.6875 699.867188 L 426.6875 735.949219 L 405 757.636719 L 383.34375 735.949219 Z M 436 696.011719 L 436 665.355469 L 466.625 665.355469 L 492.167969 690.898438 L 492.167969 721.523438 L 461.507812 721.523438 Z M 405 590.566406 L 383.34375 568.910156 L 383.34375 532.796875 L 405 511.140625 L 426.6875 532.796875 L 426.6875 568.910156 Z M 405 590.566406"
              />
            </svg>
          </div>
          <h1 className="albanlogin-app-name">AlbaniApp</h1>
        </div>

        {/* Bottom white card */}
        <div className="albanlogin-bottom">
          <form className="albanlogin-form" onSubmit={handleSignIn}>
            <div className="albanlogin-input-group">
              <input
                id="login-username"
                type="text"
                className="albanlogin-input"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="albanlogin-input-group">
              <input
                id="login-email"
                type="email"
                className="albanlogin-input"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="albanlogin-input-group">
              <input
                id="login-phone"
                type="tel"
                className="albanlogin-input"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
              />
            </div>
            <div className="albanlogin-input-group">
              <input
                id="login-password"
                type="password"
                className="albanlogin-input"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="albanlogin-btn" id="login-signin-btn">
              Sign In
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
