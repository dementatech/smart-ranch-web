

"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { loginUser, googleAuth, getCurrentUser } from "@/actions/auth";
import { getRedirectPathByRole } from "@/lib/auth-utils";
import CustomCarousel from "@/components/frontend/custom-carousel";
import Logo from "@/components/global/logo";

// Google OAuth Script
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (element: HTMLElement, config: any) => void;
          prompt: () => void;
        };
      };
    };
  }
}

// Types
interface LoginFormData {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

// Loading Fallback
function LoginLoading() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-900">
      <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
    </div>
  );
}

// Main Login Content
function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl =
    searchParams.get("returnUrl") ||
    searchParams.get("callbackUrl") ||
    searchParams.get("redirect");
  const errorParam = searchParams.get("error");

  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState<"email" | "phone">("email");

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<LoginFormData>({
    defaultValues: {
      identifier: "",
      password: "",
      rememberMe: false,
    },
  });

  // Check for existing session
  useEffect(() => {
    const checkSession = async () => {
      try {
        const result = await getCurrentUser();
        if (result.success && result.data) {
          toast.info("You're already logged in");

          if (returnUrl && !returnUrl.includes("/login")) {
            router.push(returnUrl);
          } else {
            router.push(
              getRedirectPathByRole(result.data.role || "FARMER")
            );
          }
        }
      } catch {
      } finally {
        setIsCheckingSession(false);
      }
    };

    checkSession();
  }, [router, returnUrl]);

  // URL errors
  useEffect(() => {
    if (errorParam === "SessionExpired") {
      toast.error("Your session expired. Please sign in again.");
    }
    if (errorParam === "Unauthorized") {
      toast.error("Please sign in to access Smart Ranch AI.");
    }
  }, [errorParam]);

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    clearErrors();

    try {
      const isEmail = data.identifier.includes("@");

      const result = await loginUser({
        email: isEmail ? data.identifier : undefined,
        phone: !isEmail ? data.identifier : undefined,
        password: data.password,
      });

      if (!result.success) {
        throw new Error(result.error || "Authentication failed");
      }

      toast.success("Welcome to Smart Ranch AI");

      if (returnUrl) {
        router.push(returnUrl);
      } else {
        router.push(
          getRedirectPathByRole(result.data?.user?.role || "FARMER")
        );
      }
    } catch (error: any) {
      setError("password", { message: error.message });
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingSession) return <LoginLoading />;

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl flex flex-col lg:flex-row overflow-hidden">

        {/* Left */}
        <div className="hidden lg:block lg:w-[45%]">
          <CustomCarousel />
        </div>

        {/* Right */}
        <div className="flex-1 px-6 py-10 sm:px-10 flex flex-col">
          <div className="max-w-md mx-auto w-full flex flex-col justify-center flex-1">

            {/* Logo */}
            <div className="mb-6">
              <Logo size="lg" showTagline linkTo="/" />
            </div>

            {/* Header */}
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Welcome back to{" "}
              <span className="bg-gradient-to-r from-emerald-500 to-sky-500 bg-clip-text text-transparent">
                SMART RANCH AI
              </span>
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Access your AI-powered ranch dashboard
            </p>

            {/* Toggle */}
            <div className="flex my-5 bg-slate-100 dark:bg-slate-700 rounded-xl p-1">
              {["email", "phone"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setLoginMethod(m as any)}
                  className={`flex-1 py-2 text-sm rounded-lg font-medium ${
                    loginMethod === m
                      ? "bg-white dark:bg-slate-600 shadow"
                      : "text-slate-500"
                  }`}
                >
                  {m === "email" ? <Mail className="inline w-4 h-4 mr-1" /> : <Phone className="inline w-4 h-4 mr-1" />}
                  {m === "email" ? "Email" : "Phone"}
                </button>
              ))}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <input
                {...register("identifier", { required: "Required" })}
                placeholder={loginMethod === "email" ? "Email address" : "+256 700 000 000"}
                className="w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-700"
              />

              <div className="relative">
                <input
                  {...register("password", { required: "Password required" })}
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin w-4 h-4" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    Access Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Register */}
            <p className="mt-6 text-center text-sm text-slate-500">
              New to Smart Ranch?{" "}
              <Link href="/register" className="text-emerald-600 font-semibold">
                Create Smart Ranch Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Page Wrapper
export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginContent />
    </Suspense>
  );
}
