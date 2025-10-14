"use client";

import Link from "next/link";
import { useState } from "react";
import { auth, googleProvider, appleProvider } from "@/lib/firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
  const router = useRouter(); // ✅ FIX: router instance added

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Email/Password Signup
  const handleSignup = async () => {
    if (password !== confirm) {
      alert("Passwords do not match!");
      return;
    }

    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      alert("Account created successfully!");
      console.log("User:", userCredential.user);

      // ✅ Redirect to home page
      router.push("/");
    } catch (error) {
      alert(error.message);
      console.error("Signup Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Google Sign-In
  const handleGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      console.log("Google User:", result.user);
      alert(`Welcome ${result.user.displayName}!`);

      router.push("/"); // ✅ redirect after login
    } catch (error) {
      console.error("Google Sign-In Error:", error);
      alert(error.message);
    }
  };

  // ✅ Apple Sign-In
  const handleApple = async () => {
    try {
      const result = await signInWithPopup(auth, appleProvider);
      console.log("Apple User:", result.user);
      alert(`Welcome ${result.user.displayName || "User"}!`);

      router.push("/"); // ✅ redirect after login
    } catch (error) {
      console.error("Apple Sign-In Error:", error);
      alert(error.message);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] overflow-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_40%_at_50%_-10%,rgba(99,102,241,0.18),transparent_60%),radial-gradient(60%_40%_at_50%_110%,rgba(16,185,129,0.14),transparent_70%)]" />

      <div className="relative mx-auto max-w-6xl px-4 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* Left Section */}
        <div className="order-2 lg:order-1 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/70 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur">
            <span>✨</span> <span>Join FundVista</span>
          </div>
          <h1 className="mt-3 bg-gradient-to-r from-indigo-700 via-fuchsia-600 to-teal-500 bg-clip-text text-4xl md:text-6xl font-black tracking-tight text-transparent leading-[1.05]">
            Create your account
          </h1>
          <p className="mt-4 text-gray-600 text-lg max-w-xl mx-auto lg:mx-0">
            Track funds, simulate SIPs, and build wealth with confidence. Your journey starts here.
          </p>
        </div>

        {/* Right Section */}
        <div className="order-1 lg:order-2">
          <div className="relative">
            <div className="absolute -inset-1 rounded-[28px] bg-gradient-to-r from-fuchsia-300 via-indigo-300 to-emerald-300 blur-lg opacity-60" />
            <div className="relative rounded-[24px] border-2 border-white/80 bg-white/95 p-6 sm:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.15)] backdrop-blur-xl">
              
              {/* Social Logins */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleGoogle}
                  className="inline-flex items-center justify-center gap-3 rounded-xl border-2 border-gray-100 bg-white px-4 py-3 text-sm font-semibold text-gray-800 shadow-sm hover:shadow-md transition"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-5 w-5">
                    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.827 32.658 29.273 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.153 7.957 3.043l5.657-5.657C33.896 6.053 29.189 4 24 4 12.954 4 4 12.954 4 24s8.954 20 20 20 20-8.954 20-20c0-1.341-.138-2.649-.389-3.917z"/>
                    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.818C14.655 16.108 18.961 12 24 12c3.059 0 5.842 1.153 7.957 3.043l5.657-5.657C33.896 6.053 29.189 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
                    <path fill="#4CAF50" d="M24 44c5.166 0 9.82-1.977 13.356-5.197l-6.164-5.231C29.048 35.482 26.64 36 24 36c-5.252 0-9.818-3.358-11.286-8.017l-6.542 5.036C9.5 39.556 16.227 44 24 44z"/>
                    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-1.1 3.343-3.438 5.93-6.147 7.572.002-.001 6.164 5.231 6.164 5.231C38.018 38.79 44 32.667 44 24c0-1.341-.138-2.649-.389-3.917z"/>
                  </svg>
                  Continue with Google
                </button>

                <button
                  onClick={handleApple}
                  className="inline-flex items-center justify-center gap-3 rounded-xl border-2 border-gray-100 bg-black px-4 py-3 text-sm font-semibold text-white shadow-sm hover:shadow-md transition"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                    <path d="M16.365 1.43c0 1.14-.467 2.233-1.2 3.049-.77.856-2.033 1.524-3.093 1.427-.15-1.1.492-2.279 1.226-3.069.77-.825 2.13-1.42 3.067-1.407zM20.5 17.08c-.57 1.316-.84 1.868-1.57 3.01-1.02 1.542-2.46 3.468-4.27 3.482-1 .01-1.26-.64-2.63-.64-1.37 0-1.66.62-2.67.65-1.83.06-3.34-1.87-4.36-3.41-2.36-3.56-2.61-7.75-1.15-9.98 1.05-1.62 2.71-2.58 4.29-2.58 1.6 0 2.6.66 3.92.66 1.29 0 2.07-.66 3.91-.66 1.49 0 3.07.81 4.12 2.2-3.62 1.99-3.03 7.19.39 9.85z"/>
                  </svg>
                  Continue with Apple
                </button>
              </div>

              {/* Divider */}
              <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-gray-200" />
                <span className="text-xs uppercase tracking-widest text-gray-500">Or</span>
                <div className="h-px flex-1 bg-gray-200" />
              </div>

              {/* Form */}
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Full name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Akash Sharma"
                    className="w-full rounded-2xl border-2 border-gray-100 px-4 py-3 text-base text-gray-900 shadow-inner focus:outline-none focus:ring-4 focus:ring-indigo-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border-2 border-gray-100 px-4 py-3 text-base text-gray-900 shadow-inner focus:outline-none focus:ring-4 focus:ring-indigo-200"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border-2 border-gray-100 px-4 py-3 text-base text-gray-900 shadow-inner focus:outline-none focus:ring-4 focus:ring-indigo-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Confirm password</label>
                    <input
                      type="password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border-2 border-gray-100 px-4 py-3 text-base text-gray-900 shadow-inner focus:outline-none focus:ring-4 focus:ring-indigo-200"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSignup}
                  disabled={loading}
                  className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-white font-bold shadow-lg transition hover:bg-indigo-700 hover:shadow-indigo-300/50 disabled:opacity-50"
                >
                  {loading ? "Creating..." : "Create account"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-600">
                Already have an account?{" "}
                <Link href="/signin" className="font-semibold text-indigo-700 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
