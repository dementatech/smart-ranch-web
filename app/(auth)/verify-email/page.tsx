

// "use client";

// import React, { useState, useEffect, useRef, Suspense } from "react";
// import { useRouter, useSearchParams } from "next/navigation";
// import Link from "next/link";
// import {
//   Mail,
//   CheckCircle2,
//   XCircle,
//   Loader2,
//   ArrowLeft,
//   RefreshCw,
//   ShieldCheck,
// } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";
// import { toast } from "sonner";
// import { verifyEmailAction, resendVerificationAction } from "@/actions/auth";
// import Logo from "@/components/global/logo";

// // Loading component for Suspense
// function VerifyEmailLoading() {
//   return (
//     <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
//       <div className="flex flex-col items-center gap-4">
//         <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
//         <p className="text-slate-500 dark:text-slate-400">Loading...</p>
//       </div>
//     </div>
//   );
// }

// // Main verification content
// function VerifyEmailContent() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const email = searchParams.get("email") || "";
//   const returnUrl = searchParams.get("returnUrl") || searchParams.get("callbackUrl");

//   const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
//   const [isVerifying, setIsVerifying] = useState(false);
//   const [isResending, setIsResending] = useState(false);
//   const [verificationStatus, setVerificationStatus] = useState<
//     "idle" | "success" | "error" | "pending_approval"
//   >("idle");
//   const [errorMessage, setErrorMessage] = useState("");
//   const [resendCooldown, setResendCooldown] = useState(0);

//   const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

//   // Focus first input on mount
//   useEffect(() => {
//     if (inputRefs.current[0]) {
//       inputRefs.current[0].focus();
//     }
//   }, []);

//   // Resend cooldown timer
//   useEffect(() => {
//     if (resendCooldown > 0) {
//       const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
//       return () => clearTimeout(timer);
//     }
//   }, [resendCooldown]);

//   // Auto-submit when all digits are entered
//   useEffect(() => {
//     const fullCode = code.join("");
//     if (fullCode.length === 6 && !code.includes("")) {
//       handleVerify();
//     }
//   }, [code]);

//   const handleInputChange = (index: number, value: string) => {
//     // Only allow numbers
//     if (value && !/^\d+$/.test(value)) return;

//     const newCode = [...code];

//     if (value.length > 1) {
//       // Handle paste
//       const digits = value.slice(0, 6).split("");
//       digits.forEach((digit, i) => {
//         if (index + i < 6) {
//           newCode[index + i] = digit;
//         }
//       });
//       setCode(newCode);

//       // Focus appropriate input after paste
//       const nextIndex = Math.min(index + digits.length, 5);
//       inputRefs.current[nextIndex]?.focus();
//     } else {
//       // Handle single digit
//       newCode[index] = value;
//       setCode(newCode);

//       // Move to next input
//       if (value && index < 5) {
//         inputRefs.current[index + 1]?.focus();
//       }
//     }
//   };

//   const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
//     if (e.key === "Backspace") {
//       if (!code[index] && index > 0) {
//         // Move to previous input on backspace if current is empty
//         const newCode = [...code];
//         newCode[index - 1] = "";
//         setCode(newCode);
//         inputRefs.current[index - 1]?.focus();
//       } else {
//         // Clear current input
//         const newCode = [...code];
//         newCode[index] = "";
//         setCode(newCode);
//       }
//     } else if (e.key === "ArrowLeft" && index > 0) {
//       inputRefs.current[index - 1]?.focus();
//     } else if (e.key === "ArrowRight" && index < 5) {
//       inputRefs.current[index + 1]?.focus();
//     }
//   };

//   const handlePaste = (e: React.ClipboardEvent) => {
//     e.preventDefault();
//     const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
//     if (pastedData) {
//       const newCode = [...code];
//       pastedData.split("").forEach((digit, i) => {
//         if (i < 6) newCode[i] = digit;
//       });
//       setCode(newCode);

//       // Focus last filled input or last input
//       const lastIndex = Math.min(pastedData.length - 1, 5);
//       inputRefs.current[lastIndex]?.focus();
//     }
//   };

//   const handleVerify = async () => {
//     const fullCode = code.join("");

//     if (fullCode.length !== 6) {
//       toast.error("Please enter the complete 6-digit code");
//       return;
//     }

//     if (!email) {
//       toast.error("Email address is missing");
//       return;
//     }

//     setIsVerifying(true);
//     setVerificationStatus("idle");
//     setErrorMessage("");

//     try {
//       const result = await verifyEmailAction({ email, code: fullCode });

//       if (!result.success) {
//         throw new Error(result.error || "Verification failed");
//       }

//       if (result.pendingApproval) {
//         setVerificationStatus("pending_approval");
//         toast.success("Email verified! Your account is pending admin approval.");
//       } else {
//         setVerificationStatus("success");
//         toast.success("Email verified successfully!");

//         // Redirect to complete-profile with returnUrl if provided
//         setTimeout(() => {
//           const completeProfileUrl = returnUrl
//             ? `/complete-profile?returnUrl=${encodeURIComponent(returnUrl)}`
//             : "/complete-profile";
//           router.push(completeProfileUrl);
//         }, 2000);
//       }
//     } catch (error: any) {
//       setVerificationStatus("error");
//       setErrorMessage(error.message || "Invalid verification code");
//       toast.error(error.message || "Verification failed");

//       // Clear code on error
//       setCode(["", "", "", "", "", ""]);
//       inputRefs.current[0]?.focus();
//     } finally {
//       setIsVerifying(false);
//     }
//   };

//   const handleResend = async () => {
//     if (resendCooldown > 0 || !email) return;

//     setIsResending(true);

//     try {
//       const result = await resendVerificationAction(email);

//       if (result.success) {
//         toast.success("Verification code sent!");
//         setResendCooldown(60); // 60 second cooldown
//         setCode(["", "", "", "", "", ""]);
//         setVerificationStatus("idle");
//         setErrorMessage("");
//         inputRefs.current[0]?.focus();
//       } else if (result.error) {
//         toast.error(result.error);
//       }
//     } catch (error) {
//       toast.error("Failed to resend code");
//     } finally {
//       setIsResending(false);
//     }
//   };

//   // Mask email for display
//   const maskEmail = (email: string) => {
//     if (!email) return "";
//     const [username, domain] = email.split("@");
//     if (!username || !domain) return email;
//     const masked =
//       username.length > 3
//         ? `${username.slice(0, 2)}${"*".repeat(username.length - 3)}${username.slice(-1)}`
//         : username;
//     return `${masked}@${domain}`;
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-900/10 flex items-center justify-center p-4">
//       {/* Background decoration */}
//       <div className="absolute inset-0 overflow-hidden pointer-events-none">
//         <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl" />
//         <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl" />
//       </div>

//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.5 }}
//         className="relative w-full max-w-md"
//       >
//         <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl shadow-slate-200/50 dark:shadow-slate-900/50 p-8 sm:p-10">
//           {/* Back link */}
//           <Link
//             href={returnUrl ? `/login?returnUrl=${encodeURIComponent(returnUrl)}` : "/login"}
//             className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-600 transition-colors mb-6"
//           >
//             <ArrowLeft className="w-4 h-4" />
//             Back to login
//           </Link>

//           {/* Logo */}
//           <div className="flex justify-center mb-6">
//             <Logo size="lg" />
//           </div>

//           {/* Content based on status */}
//           <AnimatePresence mode="wait">
//             {verificationStatus === "success" ? (
//               <motion.div
//                 key="success"
//                 initial={{ opacity: 0, scale: 0.9 }}
//                 animate={{ opacity: 1, scale: 1 }}
//                 exit={{ opacity: 0, scale: 0.9 }}
//                 className="text-center py-8"
//               >
//                 <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
//                   <CheckCircle2 className="w-10 h-10 text-emerald-600" />
//                 </div>
//                 <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
//                   Email Verified!
//                 </h2>
//                 <p className="text-slate-500 dark:text-slate-400 mb-6">
//                   Your email has been verified successfully. Let&apos;s complete your profile.
//                 </p>
//                 <div className="flex items-center justify-center gap-2 text-emerald-600">
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                   <span className="text-sm">Redirecting to complete profile...</span>
//                 </div>
//               </motion.div>
//             ) : verificationStatus === "pending_approval" ? (
//               <motion.div
//                 key="pending"
//                 initial={{ opacity: 0, scale: 0.9 }}
//                 animate={{ opacity: 1, scale: 1 }}
//                 exit={{ opacity: 0, scale: 0.9 }}
//                 className="text-center py-8"
//               >
//                 <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
//                   <ShieldCheck className="w-10 h-10 text-yellow-600" />
//                 </div>
//                 <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
//                   Email Verified!
//                 </h2>
//                 <p className="text-slate-500 dark:text-slate-400 mb-6">
//                   Your account is pending admin approval. You&apos;ll receive a
//                   notification once approved.
//                 </p>
//                 <Link
//                   href="/login"
//                   className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
//                 >
//                   Back to Login
//                 </Link>
//               </motion.div>
//             ) : (
//               <motion.div
//                 key="form"
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 exit={{ opacity: 0 }}
//               >
//                 {/* Header */}
//                 <div className="text-center mb-8">
//                   <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
//                     <Mail className="w-8 h-8 text-emerald-600" />
//                   </div>
//                   <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
//                     Verify Your Email
//                   </h1>
//                   <p className="text-slate-500 dark:text-slate-400 text-sm">
//                     We sent a 6-digit code to
//                   </p>
//                   <p className="text-emerald-600 font-medium mt-1">
//                     {maskEmail(email)}
//                   </p>
//                 </div>

//                 {/* Error message */}
//                 <AnimatePresence>
//                   {verificationStatus === "error" && errorMessage && (
//                     <motion.div
//                       initial={{ opacity: 0, height: 0 }}
//                       animate={{ opacity: 1, height: "auto" }}
//                       exit={{ opacity: 0, height: 0 }}
//                       className="mb-6"
//                     >
//                       <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl">
//                         <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
//                         <p className="text-sm text-red-600 dark:text-red-400">
//                           {errorMessage}
//                         </p>
//                       </div>
//                     </motion.div>
//                   )}
//                 </AnimatePresence>

//                 {/* Code input */}
//                 <div className="mb-6">
//                   <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 text-center">
//                     Enter verification code
//                   </label>
//                   <div
//                     className="flex justify-center gap-2 sm:gap-3"
//                     onPaste={handlePaste}
//                   >
//                     {code.map((digit, index) => (
//                       <input
//                         key={index}
//                         ref={(el) => {
//                           inputRefs.current[index] = el;
//                         }}
//                         type="text"
//                         inputMode="numeric"
//                         maxLength={6}
//                         value={digit}
//                         onChange={(e) => handleInputChange(index, e.target.value)}
//                         onKeyDown={(e) => handleKeyDown(index, e)}
//                         disabled={isVerifying}
//                         className={`w-11 h-14 sm:w-12 sm:h-16 text-center text-xl sm:text-2xl font-bold rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed ${
//                           verificationStatus === "error"
//                             ? "border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 text-red-600"
//                             : digit
//                             ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"
//                             : "border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white"
//                         } focus:border-emerald-500`}
//                       />
//                     ))}
//                   </div>
//                 </div>

//                 {/* Verify button */}
//                 <button
//                   onClick={handleVerify}
//                   disabled={isVerifying || code.join("").length !== 6}
//                   className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none transition-all"
//                 >
//                   {isVerifying ? (
//                     <>
//                       <Loader2 className="w-5 h-5 animate-spin" />
//                       Verifying...
//                     </>
//                   ) : (
//                     <>
//                       <CheckCircle2 className="w-5 h-5" />
//                       Verify Email
//                     </>
//                   )}
//                 </button>

//                 {/* Resend section */}
//                 <div className="mt-6 text-center">
//                   <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
//                     Didn&apos;t receive the code?
//                   </p>
//                   <button
//                     onClick={handleResend}
//                     disabled={isResending || resendCooldown > 0}
//                     className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                   >
//                     {isResending ? (
//                       <>
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                         Sending...
//                       </>
//                     ) : resendCooldown > 0 ? (
//                       <>
//                         <RefreshCw className="w-4 h-4" />
//                         Resend in {resendCooldown}s
//                       </>
//                     ) : (
//                       <>
//                         <RefreshCw className="w-4 h-4" />
//                         Resend Code
//                       </>
//                     )}
//                   </button>
//                 </div>

//                 {/* Help text */}
//                 <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
//                   Check your spam folder if you don&apos;t see the email.
//                   <br />
//                   The code expires in 10 minutes.
//                 </p>
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>

//         {/* Footer */}
//         <p className="text-center text-sm text-slate-400 dark:text-slate-500 mt-6">
//           Need help?{" "}
//           <Link href="/contact" className="text-emerald-600 hover:underline">
//             Contact Support
//           </Link>
//         </p>
//       </motion.div>
//     </div>
//   );
// }

// // Main page component with Suspense boundary
// export default function VerifyEmailPage() {
//   return (
//     <Suspense fallback={<VerifyEmailLoading />}>
//       <VerifyEmailContent />
//     </Suspense>
//   );
// }





"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { verifyEmailAction, resendVerificationAction } from "@/actions/auth";
import Logo from "@/components/global/logo";

// Loading component for Suspense
function VerifyEmailLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
        <p className="text-slate-500 dark:text-slate-400">Loading...</p>
      </div>
    </div>
  );
}

// Main verification content
function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const returnUrl = searchParams.get("returnUrl") || searchParams.get("callbackUrl");

  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<
    "idle" | "success" | "error" | "pending_approval"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus first input on mount
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Auto-submit when all digits are entered
  useEffect(() => {
    const fullCode = code.join("");
    if (fullCode.length === 6 && !code.includes("")) {
      handleVerify();
    }
  }, [code]);

  const handleInputChange = (index: number, value: string) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) return;

    const newCode = [...code];

    if (value.length > 1) {
      // Handle paste
      const digits = value.slice(0, 6).split("");
      digits.forEach((digit, i) => {
        if (index + i < 6) {
          newCode[index + i] = digit;
        }
      });
      setCode(newCode);

      // Focus appropriate input after paste
      const nextIndex = Math.min(index + digits.length, 5);
      inputRefs.current[nextIndex]?.focus();
    } else {
      // Handle single digit
      newCode[index] = value;
      setCode(newCode);

      // Move to next input
      if (value && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      if (!code[index] && index > 0) {
        // Move to previous input on backspace if current is empty
        const newCode = [...code];
        newCode[index - 1] = "";
        setCode(newCode);
        inputRefs.current[index - 1]?.focus();
      } else {
        // Clear current input
        const newCode = [...code];
        newCode[index] = "";
        setCode(newCode);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pastedData) {
      const newCode = [...code];
      pastedData.split("").forEach((digit, i) => {
        if (i < 6) newCode[i] = digit;
      });
      setCode(newCode);

      // Focus last filled input or last input
      const lastIndex = Math.min(pastedData.length - 1, 5);
      inputRefs.current[lastIndex]?.focus();
    }
  };

  const handleVerify = async () => {
    const fullCode = code.join("");

    if (fullCode.length !== 6) {
      toast.error("Please enter the complete 6-digit code");
      return;
    }

    if (!email) {
      toast.error("Email address is missing");
      return;
    }

    setIsVerifying(true);
    setVerificationStatus("idle");
    setErrorMessage("");

    try {
      const result = await verifyEmailAction({ email, code: fullCode });

      if (!result.success) {
        throw new Error(result.error || "Verification failed");
      }

      if (result.pendingApproval) {
        setVerificationStatus("pending_approval");
        toast.success("Email verified! Your account is pending admin approval.");
      } else {
        setVerificationStatus("success");
        toast.success("Email verified successfully!");

        // Redirect to complete-profile to add more info, then to login
        // Pass email so complete-profile can identify the user
        setTimeout(() => {
          const completeProfileUrl = returnUrl
            ? `/complete-profile?email=${encodeURIComponent(email)}&returnUrl=${encodeURIComponent(returnUrl)}`
            : `/complete-profile?email=${encodeURIComponent(email)}`;
          router.push(completeProfileUrl);
        }, 2000);
      }
    } catch (error: any) {
      setVerificationStatus("error");
      setErrorMessage(error.message || "Invalid verification code");
      toast.error(error.message || "Verification failed");

      // Clear code on error
      setCode(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || !email) return;

    setIsResending(true);

    try {
      const result = await resendVerificationAction(email);

      if (result.success) {
        toast.success("Verification code sent!");
        setResendCooldown(60); // 60 second cooldown
        setCode(["", "", "", "", "", ""]);
        setVerificationStatus("idle");
        setErrorMessage("");
        inputRefs.current[0]?.focus();
      } else if (result.error) {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error("Failed to resend code");
    } finally {
      setIsResending(false);
    }
  };

  // Mask email for display
  const maskEmail = (email: string) => {
    if (!email) return "";
    const [username, domain] = email.split("@");
    if (!username || !domain) return email;
    const masked =
      username.length > 3
        ? `${username.slice(0, 2)}${"*".repeat(username.length - 3)}${username.slice(-1)}`
        : username;
    return `${masked}@${domain}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-900/10 flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl shadow-slate-200/50 dark:shadow-slate-900/50 p-8 sm:p-10">
          {/* Back link */}
          <Link
            href={returnUrl ? `/login?returnUrl=${encodeURIComponent(returnUrl)}` : "/login"}
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-600 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to login
          </Link>

          {/* Logo */}
          <div className="flex justify-center mb-6">
            <Logo size="lg" />
          </div>

          {/* Content based on status */}
          <AnimatePresence mode="wait">
            {verificationStatus === "success" ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Email Verified!
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mb-6">
                  Your email has been verified successfully. Let&apos;s complete your profile.
                </p>
                <div className="flex items-center justify-center gap-2 text-emerald-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Redirecting to complete profile...</span>
                </div>
              </motion.div>
            ) : verificationStatus === "pending_approval" ? (
              <motion.div
                key="pending"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck className="w-10 h-10 text-yellow-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Email Verified!
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mb-6">
                  Your account is pending admin approval. You&apos;ll receive a
                  notification once approved.
                </p>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
                >
                  Back to Login
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* Header */}
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Mail className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                    Verify Your Email
                  </h1>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">
                    We sent a 6-digit code to
                  </p>
                  <p className="text-emerald-600 font-medium mt-1">
                    {maskEmail(email)}
                  </p>
                </div>

                {/* Error message */}
                <AnimatePresence>
                  {verificationStatus === "error" && errorMessage && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-6"
                    >
                      <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl">
                        <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                        <p className="text-sm text-red-600 dark:text-red-400">
                          {errorMessage}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Code input */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 text-center">
                    Enter verification code
                  </label>
                  <div
                    className="flex justify-center gap-2 sm:gap-3"
                    onPaste={handlePaste}
                  >
                    {code.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => {
                          inputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={digit}
                        onChange={(e) => handleInputChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        disabled={isVerifying}
                        className={`w-11 h-14 sm:w-12 sm:h-16 text-center text-xl sm:text-2xl font-bold rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed ${
                          verificationStatus === "error"
                            ? "border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 text-red-600"
                            : digit
                            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"
                            : "border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white"
                        } focus:border-emerald-500`}
                      />
                    ))}
                  </div>
                </div>

                {/* Verify button */}
                <button
                  onClick={handleVerify}
                  disabled={isVerifying || code.join("").length !== 6}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none transition-all"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      Verify Email
                    </>
                  )}
                </button>

                {/* Resend section */}
                <div className="mt-6 text-center">
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
                    Didn&apos;t receive the code?
                  </p>
                  <button
                    onClick={handleResend}
                    disabled={isResending || resendCooldown > 0}
                    className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isResending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending...
                      </>
                    ) : resendCooldown > 0 ? (
                      <>
                        <RefreshCw className="w-4 h-4" />
                        Resend in {resendCooldown}s
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4" />
                        Resend Code
                      </>
                    )}
                  </button>
                </div>

                {/* Help text */}
                <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
                  Check your spam folder if you don&apos;t see the email.
                  <br />
                  The code expires in 10 minutes.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-slate-400 dark:text-slate-500 mt-6">
          Need help?{" "}
          <Link href="/contact" className="text-emerald-600 hover:underline">
            Contact Support
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

// Main page component with Suspense boundary
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerifyEmailLoading />}>
      <VerifyEmailContent />
    </Suspense>
  );
}