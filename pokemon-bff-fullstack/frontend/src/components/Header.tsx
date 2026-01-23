"use client";

import { useRouter } from "next/navigation";
import { logout } from "@/services/auth.service";
import { useAuth } from "@/context/AuthContext";

type HeaderProps = {
  favoritesCount: number;
};

export default function Header({ favoritesCount }: HeaderProps) {
  const router = useRouter();
  const { user, loading } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (loading || !user) return null;

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b">
      <div className="font-semibold">
        Welcome, {user.name}
      </div>

      <div className="flex items-center gap-6">
        <span>⭐ Favorites: {favoritesCount}</span>

        <button onClick={handleLogout} className="text-sm underline">
          Logout
        </button>
      </div>
    </header>
  );
}
