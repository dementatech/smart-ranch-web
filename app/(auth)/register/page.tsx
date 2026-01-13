"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  Check,
  X,
  ChevronRight,
  Building2,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { registerUser, googleAuth, getCurrentUser } from "@/actions/auth";
import CustomCarousel from "@/components/frontend/custom-carousel";
import { Button } from "@/components/ui/button";
import Logo from "@/components/global/logo";
import { getRedirectPathByRole } from "@/lib/auth-utils";

/* -------------------- GOOGLE TYPES -------------------- */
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

/* -------------------- TYPES -------------------- */
interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: "TENANT" | "LANDLORD" | "FIELD_OFFICER";
  agreeToTerms: boolean;
}

type UserType = "TENANT" | "LANDLORD" | "FIELD_OFFICER";

/* -------------------- PASSWORD STRENGTH -------------------- */
const getPasswordStrength = (password: string) => {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  const labels = ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"];
  const colors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-emerald-500",
    "bg-green-500",
  ];

  return {
    score: strength,
    label: labels[strength - 1] || "Very Weak",
    color: colors[strength - 1] || "bg-red-500",
  };
};

/* -------------------- USER ROLES (UI ONLY) -------------------- */
const userTypes: {
  value: UserType;
  label: string;
  description: string;
  icon: any;
}[] = [
  {
    value: "TENANT",
    label: "Farmer",
    description: "Manage and monitor livestock",
    icon: Users,
  },
  {
    value: "LANDLORD",
    label: "Ranch Owner",
    description: "Oversee herds and ranch operations",
    icon: Building2,
  },
  {
    value: "FIELD_OFFICER",
    label: "Veterinarian",
    description: "Track animal health & treatments",
    icon: UserCheck,
  },
];

/* -------------------- LOADING -------------------- */
function RegisterLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
      <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
    </div>
  );
}

/* -------------------- MAIN CONTENT -------------------- */
function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl =
    searchParams.get("returnUrl") ||
    searchParams.get("callbackUrl") ||
    searchParams.get("redirect");

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserType>("TENANT");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    defaultValues: {
      role: "TENANT",
      agreeToTerms: false,
    },
  });

  const password = watch("password", "");
  const passwordStrength = getPasswordStrength(password);

  /* -------------------- SESSION CHECK -------------------- */
  useEffect(() => {
    const checkSession = async () => {
      try {
        const result = await getCurrentUser();
        if (result.success && result.data) {
          toast.info("You're already logged in");
          const path = returnUrl
            ? returnUrl
            : getRedirectPathByRole(result.data.role || "TENANT");
          router.push(path);
        }
      } finally {
        setIsCheckingSession(false);
      }
    };
    checkSession();
  }, [router, returnUrl]);

  /* -------------------- GOOGLE INIT -------------------- */
  useEffect(() => {
    if (isCheckingSession) return;

    const initGoogle = () => {
      if (!window.google) return;

      window.google.accounts.id.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        callback: handleGoogleCallback,
      });

      const el = document.getElementById("google-signup-button");
      if (el) {
        window.google.accounts.id.renderButton(el, {
          theme: "outline",
          size: "large",
          width: "100%",
          text: "signup_with",
        });
      }
    };

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = initGoogle;
    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, [isCheckingSession, selectedRole]);

  const handleGoogleCallback = async (response: any) => {
    setIsGoogleLoading(true);
    try {
      const result = await googleAuth({
        idToken: response.credential,
        role: selectedRole,
      });

      if (!result.success) throw new Error(result.error);

      toast.success("Account created successfully");
      router.push(
        returnUrl ||
          getRedirectPathByRole(result.data?.user?.role || "TENANT")
      );
    } catch (e: any) {
      toast.error(e.message || "Google signup failed");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const onSubmit = async (data: RegisterFormData) => {
    if (step === 1) return setStep(2);

    if (data.password !== data.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (!data.agreeToTerms) {
      toast.error("You must agree to the terms");
      return;
    }

    setIsLoading(true);
    try {
      const result = await registerUser({
        ...data,
        role: selectedRole,
      });

      if (!result.success) throw new Error(result.error);

      toast.success("Registration successful. Verify your email.");
      router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
    } catch (e: any) {
      toast.error(e.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingSession) return <RegisterLoading />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex justify-center p-4">
      <div className="w-full max-w-7xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl flex overflow-hidden">
        <div className="hidden lg:block lg:w-[45%]">
          <CustomCarousel />
        </div>

        <div className="flex-1 p-6 flex flex-col items-center justify-center">
          <Logo size="lg" />
          <h1 className="text-3xl font-bold mt-4">
            Join{" "}
            <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
              Smart Livestock AI
            </span>
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md mt-6 space-y-4">
            {step === 1 && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {userTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => {
                          setSelectedRole(type.value);
                          setValue("role", type.value);
                        }}
                        className={`p-3 rounded-xl border ${
                          selectedRole === type.value
                            ? "border-emerald-500 bg-emerald-50"
                            : "border-slate-200"
                        }`}
                      >
                        <Icon className="mx-auto mb-1 text-emerald-600" />
                        <span className="text-xs font-semibold">{type.label}</span>
                      </button>
                    );
                  })}
                </div>

                <input {...register("firstName", { required: true })} placeholder="First Name" className="input" />
                <input {...register("lastName", { required: true })} placeholder="Last Name" className="input" />
                <input {...register("email", { required: true })} placeholder="Email" className="input" />
                <input {...register("phone", { required: true })} placeholder="Phone" className="input" />

                <button type="submit" className="btn-primary">
                  Continue to Livestock Setup <ChevronRight />
                </button>

                <div id="google-signup-button" />
                {isGoogleLoading && <Loader2 className="animate-spin mx-auto" />}
              </>
            )}

            {step === 2 && (
              <>
                <input {...register("password", { required: true })} type="password" placeholder="Password" className="input" />
                <input {...register("confirmPassword", { required: true })} type="password" placeholder="Confirm Password" className="input" />

                <label className="flex gap-2 text-sm">
                  <input type="checkbox" {...register("agreeToTerms")} />
                  I agree to the Terms & Privacy Policy
                </label>

                <button disabled={isLoading} className="btn-primary">
                  {isLoading ? "Creating Ranch Account..." : "Create Livestock Account"}
                </button>
              </>
            )}
          </form>

          <p className="mt-4 text-sm">
            Already have an account? <Link href="/login" className="text-emerald-600">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------- PAGE -------------------- */
export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterLoading />}>
      <RegisterContent />
    </Suspense>
  );
}
