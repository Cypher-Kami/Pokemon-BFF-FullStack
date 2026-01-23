"use client";

import { useState, useEffect } from "react";
import { login, register } from "@/services/auth.service";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      router.replace("/pokemon");
    }
  }, [router]);

  const handleLogin = async () => {
    await login(loginForm.email, loginForm.password);
    router.push("/pokemon");
  };

  const handleRegister = async () => {
    await register(
      registerForm.name,
      registerForm.email,
      registerForm.password
    );
    await login(registerForm.email, registerForm.password);
    router.push("/pokemon");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-5xl bg-white rounded-xl shadow-lg grid grid-cols-1 md:grid-cols-2 overflow-hidden">
        
        {/* LOGIN */}
        <div className="p-10">
          <h2 className="text-2xl font-semibold mb-6">Login</h2>

          <div className="space-y-4">
            <input
              className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="Email"
              value={loginForm.email}
              onChange={(e) =>
                setLoginForm({ ...loginForm, email: e.target.value })
              }
            />

            <input
              className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              type="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={(e) =>
                setLoginForm({ ...loginForm, password: e.target.value })
              }
            />

            <button
              onClick={handleLogin}
              className="w-full rounded-md bg-black py-2 text-sm font-medium text-white hover:bg-gray-800 transition"
            >
              Sign in
            </button>
          </div>
        </div>

        {/* REGISTER */}
        <div className="p-10 bg-gray-100">
          <h2 className="text-2xl font-semibold mb-6">Register</h2>

          <div className="space-y-4">
            <input
              className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="Name"
              value={registerForm.name}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, name: e.target.value })
              }
            />

            <input
              className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="Email"
              value={registerForm.email}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, email: e.target.value })
              }
            />

            <input
              className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              type="password"
              placeholder="Password"
              value={registerForm.password}
              onChange={(e) =>
                setRegisterForm({
                  ...registerForm,
                  password: e.target.value,
                })
              }
            />

            <button
              onClick={handleRegister}
              className="w-full rounded-md border border-black py-2 text-sm font-medium text-black hover:bg-black hover:text-white transition"
            >
              Create account
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
