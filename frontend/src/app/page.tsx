"use client";

import { useState, useEffect } from "react";
import { login, register } from "@/services/auth.service";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { LogIn, UserPlus, Mail, Lock, User, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({
    loginEmail: "",
    loginPassword: "",
    registerName: "",
    registerEmail: "",
    registerPassword: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      router.replace("/pokemon");
    }
  }, [router]);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateLoginForm = (): boolean => {
    const newErrors = {
      loginEmail: "",
      loginPassword: "",
      registerName: "",
      registerEmail: "",
      registerPassword: "",
    };

    if (!loginForm.email) {
      newErrors.loginEmail = "Email is required";
    } else if (!validateEmail(loginForm.email)) {
      newErrors.loginEmail = "Invalid email format";
    }

    if (!loginForm.password) {
      newErrors.loginPassword = "Password is required";
    } else if (loginForm.password.length < 6) {
      newErrors.loginPassword = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return !newErrors.loginEmail && !newErrors.loginPassword;
  };

  const validateRegisterForm = (): boolean => {
    const newErrors = {
      loginEmail: "",
      loginPassword: "",
      registerName: "",
      registerEmail: "",
      registerPassword: "",
    };

    if (!registerForm.name) {
      newErrors.registerName = "Name is required";
    }

    if (!registerForm.email) {
      newErrors.registerEmail = "Email is required";
    } else if (!validateEmail(registerForm.email)) {
      newErrors.registerEmail = "Invalid email format";
    }

    if (!registerForm.password) {
      newErrors.registerPassword = "Password is required";
    } else if (registerForm.password.length < 6) {
      newErrors.registerPassword = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return !newErrors.registerName && !newErrors.registerEmail && !newErrors.registerPassword;
  };

  const handleLogin = async () => {
    if (!validateLoginForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setIsLoggingIn(true);
    try {
      await login(loginForm.email, loginForm.password);
      await refreshUser();
      toast.success("Login successful! Welcome back!");
      router.push("/pokemon");
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Invalid credentials. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegister = async () => {
    if (!validateRegisterForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setIsRegistering(true);
    try {
      await register(
        registerForm.name,
        registerForm.email,
        registerForm.password
      );
      toast.success("Account created successfully!");
      await login(registerForm.email, registerForm.password);
      await refreshUser();
      toast.success("Welcome! You're now logged in!");
      router.push("/pokemon");
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Registration failed. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* LOGIN */}
        <Card className="shadow-xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <LogIn className="h-6 w-6" />
              Login
            </CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login-email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </Label>
              <Input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={loginForm.email}
                onChange={(e) => {
                  setLoginForm({ ...loginForm, email: e.target.value });
                  setErrors({ ...errors, loginEmail: "" });
                }}
                className={errors.loginEmail ? "border-red-500" : ""}
              />
              {errors.loginEmail && (
                <p className="text-sm text-red-500">{errors.loginEmail}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password" className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Password
              </Label>
              <Input
                id="login-password"
                type="password"
                placeholder="••••••••"
                value={loginForm.password}
                onChange={(e) => {
                  setLoginForm({ ...loginForm, password: e.target.value });
                  setErrors({ ...errors, loginPassword: "" });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleLogin();
                }}
                className={errors.loginPassword ? "border-red-500" : ""}
              />
              {errors.loginPassword && (
                <p className="text-sm text-red-500">{errors.loginPassword}</p>
              )}
            </div>

            <Button
              onClick={handleLogin}
              className="w-full"
              size="lg"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4 mr-2" />
                  Sign in
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* REGISTER */}
        <Card className="shadow-xl border-primary/20">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <UserPlus className="h-6 w-6" />
              Register
            </CardTitle>
            <CardDescription>
              Create a new account to get started
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="register-name" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Name
              </Label>
              <Input
                id="register-name"
                placeholder="John Doe"
                value={registerForm.name}
                onChange={(e) => {
                  setRegisterForm({ ...registerForm, name: e.target.value });
                  setErrors({ ...errors, registerName: "" });
                }}
                className={errors.registerName ? "border-red-500" : ""}
              />
              {errors.registerName && (
                <p className="text-sm text-red-500">{errors.registerName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </Label>
              <Input
                id="register-email"
                type="email"
                placeholder="you@example.com"
                value={registerForm.email}
                onChange={(e) => {
                  setRegisterForm({ ...registerForm, email: e.target.value });
                  setErrors({ ...errors, registerEmail: "" });
                }}
                className={errors.registerEmail ? "border-red-500" : ""}
              />
              {errors.registerEmail && (
                <p className="text-sm text-red-500">{errors.registerEmail}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-password" className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Password
              </Label>
              <Input
                id="register-password"
                type="password"
                placeholder="••••••••"
                value={registerForm.password}
                onChange={(e) => {
                  setRegisterForm({
                    ...registerForm,
                    password: e.target.value,
                  });
                  setErrors({ ...errors, registerPassword: "" });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleRegister();
                }}
                className={errors.registerPassword ? "border-red-500" : ""}
              />
              {errors.registerPassword && (
                <p className="text-sm text-red-500">{errors.registerPassword}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Minimum 6 characters
              </p>
            </div>

            <Button
              onClick={handleRegister}
              className="w-full"
              variant="outline"
              size="lg"
              disabled={isRegistering}
            >
              {isRegistering ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Create account
                </>
              )}
            </Button>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
