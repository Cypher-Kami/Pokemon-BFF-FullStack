"use client";

import { useRouter } from "next/navigation";
import { logout } from "@/services/auth.service";
import { useAuth } from "@/context/AuthContext";
import { Star, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-2 font-semibold">
          <User className="h-5 w-5 text-primary" />
          <span>Welcome, {user.name}</span>
        </div>

        <div className="flex items-center gap-4">
          <Badge variant="outline" className="flex items-center gap-1.5 px-3 py-1.5">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium">{favoritesCount}</span>
          </Badge>

          <Button 
            onClick={handleLogout} 
            variant="ghost" 
            size="sm"
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
