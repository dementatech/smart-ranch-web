// "use client";

// import React, { useState, useEffect, Suspense } from "react";
// import { useRouter, useSearchParams } from "next/navigation";
// import Link from "next/link";
// import { useForm } from "react-hook-form";
// import {
//   Phone,
//   MapPin,
//   Building2,
//   User,
//   Loader2,
//   CheckCircle2,
//   ArrowRight,
//   Shield,
// } from "lucide-react";
// import { motion } from "framer-motion";
// import { toast } from "sonner";
// import { completeProfile, getCurrentUser } from "@/actions/auth";
// import { getRedirectPathByRole } from "@/lib/auth-utils";
// import Logo from "@/components/global/logo";

// // Types
// interface CompleteProfileFormData {
//   phone: string;
//   address?: string;
//   district?: string;
//   city?: string;
// }

// // Ugandan Districts (sample - you can expand this)
// const ugandanDistricts = [
//   "Kampala",
//   "Wakiso",
//   "Mukono",
//   "Jinja",
//   "Mbale",
//   "Gulu",
//   "Lira",
//   "Mbarara",
//   "Kabale",
//   "Fort Portal",
//   "Masaka",
//   "Entebbe",
//   "Hoima",
//   "Arua",
//   "Soroti",
// ];

// // Loading component
// function CompleteProfileLoading() {
//   return (
//     <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
//       <div className="flex flex-col items-center gap-4">
//         <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
//         <p className="text-slate-500 dark:text-slate-400">Loading...</p>
//       </div>
//     </div>
//   );
// }

// // Main content
// function CompleteProfileContent() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const returnUrl = searchParams.get("returnUrl");
//   const [isLoading, setIsLoading] = useState(false);
//   const [isCheckingUser, setIsCheckingUser] = useState(true);
//   const [user, setUser] = useState<any>(null);

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<CompleteProfileFormData>({
//     defaultValues: {
//       phone: "",
//       address: "",
//       district: "",
//       city: "",
//     },
//   });

//   // Check if user needs to complete profile
//   useEffect(() => {
//     const checkUser = async () => {
//       try {
//         const result = await getCurrentUser();
        
//         if (!result.success || !result.data) {
//           // Not logged in, redirect to login
//           toast.error("Please login first");
//           router.push("/login");
//           return;
//         }

//         const userData = result.data;
//         setUser(userData);

//         // If user already has phone, redirect to returnUrl or dashboard
//         if (userData.phone) {
//           if (returnUrl && !returnUrl.includes("/login") && !returnUrl.includes("/register")) {
//             router.push(returnUrl);
//           } else {
//             const redirectPath = getRedirectPathByRole(userData.role);
//             router.push(redirectPath);
//           }
//           return;
//         }

//         setIsCheckingUser(false);
//       } catch (error) {
//         console.error("Error checking user:", error);
//         router.push("/login");
//       }
//     };

//     checkUser();
//   }, [router]);

//   const onSubmit = async (data: CompleteProfileFormData) => {
//     setIsLoading(true);

//     try {
//       const result = await completeProfile({
//         phone: data.phone,
//         address: data.address,
//         district: data.district,
//         city: data.city,
//       });

//       if (!result.success) {
//         throw new Error(result.error || "Failed to complete profile");
//       }

//       toast.success("Profile completed successfully!");

//       // Redirect to returnUrl if provided, otherwise to role-based dashboard
//       if (returnUrl && !returnUrl.includes("/login") && !returnUrl.includes("/register")) {
//         router.push(returnUrl);
//       } else {
//         const redirectPath = getRedirectPathByRole(user?.role || "TENANT");
//         router.push(redirectPath);
//       }
//     } catch (error: any) {
//       toast.error(error.message || "Failed to complete profile");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Show loading while checking user
//   if (isCheckingUser) {
//     return <CompleteProfileLoading />;
//   }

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
//         className="relative w-full max-w-lg"
//       >
//         <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl shadow-slate-200/50 dark:shadow-slate-900/50 p-8 sm:p-10">
//           {/* Logo */}
//           <div className="flex justify-center mb-6">
//             <Logo size="lg" />
//           </div>

//           {/* Header */}
//           <div className="text-center mb-8">
//             <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
//               <Shield className="w-8 h-8 text-emerald-600" />
//             </div>
//             <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
//               Complete Your Profile
//             </h1>
//             <p className="text-slate-500 dark:text-slate-400 text-sm">
//               Welcome{user?.firstName ? `, ${user.firstName}` : ""}! Please add your contact information to continue.
//             </p>
//           </div>

//           {/* User Info Card */}
//           {user && (
//             <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 mb-6 flex items-center gap-4">
//               {user.imageUrl ? (
//                 <img
//                   src={user.imageUrl}
//                   alt={user.name || "User"}
//                   className="w-12 h-12 rounded-full object-cover"
//                 />
//               ) : (
//                 <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
//                   <User className="w-6 h-6 text-emerald-600" />
//                 </div>
//               )}
//               <div className="flex-1 min-w-0">
//                 <p className="font-medium text-slate-900 dark:text-white truncate">
//                   {user.name || `${user.firstName} ${user.lastName}`}
//                 </p>
//                 <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
//                   {user.email}
//                 </p>
//               </div>
//               <div className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
//                 <CheckCircle2 className="w-4 h-4" />
//                 Verified
//               </div>
//             </div>
//           )}

//           {/* Form */}
//           <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
//             {/* Phone Number - Required */}
//             <div>
//               <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
//                 Phone Number <span className="text-red-500">*</span>
//               </label>
//               <div className="relative">
//                 <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
//                 <input
//                   {...register("phone", {
//                     required: "Phone number is required",
//                     pattern: {
//                       value: /^\+?[1-9]\d{6,14}$/,
//                       message: "Please enter a valid phone number",
//                     },
//                   })}
//                   type="tel"
//                   placeholder="+256 700 123 456"
//                   className={`w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
//                     errors.phone
//                       ? "border-red-500"
//                       : "border-slate-200 dark:border-slate-600"
//                   }`}
//                 />
//               </div>
//               {errors.phone && (
//                 <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>
//               )}
//               <p className="mt-1 text-xs text-slate-400">
//                 We&apos;ll use this to contact you about properties
//               </p>
//             </div>

//             {/* District - Optional */}
//             <div>
//               <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
//                 District
//               </label>
//               <div className="relative">
//                 <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
//                 <select
//                   {...register("district")}
//                   className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 appearance-none cursor-pointer"
//                 >
//                   <option value="">Select district (optional)</option>
//                   {ugandanDistricts.map((district) => (
//                     <option key={district} value={district}>
//                       {district}
//                     </option>
//                   ))}
//                 </select>
//                 <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
//                   <svg
//                     className="w-4 h-4 text-slate-400"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M19 9l-7 7-7-7"
//                     />
//                   </svg>
//                 </div>
//               </div>
//             </div>

//             {/* City - Optional */}
//             <div>
//               <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
//                 City/Town
//               </label>
//               <div className="relative">
//                 <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
//                 <input
//                   {...register("city")}
//                   type="text"
//                   placeholder="e.g., Ntinda, Kololo, Bukoto"
//                   className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
//                 />
//               </div>
//             </div>

//             {/* Address - Optional */}
//             <div>
//               <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
//                 Address
//               </label>
//               <div className="relative">
//                 <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
//                 <textarea
//                   {...register("address")}
//                   rows={2}
//                   placeholder="Your street address (optional)"
//                   className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
//                 />
//               </div>
//             </div>

//             {/* Submit Button */}
//             <button
//               type="submit"
//               disabled={isLoading}
//               className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
//             >
//               {isLoading ? (
//                 <>
//                   <Loader2 className="w-5 h-5 animate-spin" />
//                   Saving...
//                 </>
//               ) : (
//                 <>
//                   Complete Profile
//                   <ArrowRight className="w-5 h-5" />
//                 </>
//               )}
//             </button>

//             {/* Skip Link */}
//             <p className="text-center text-sm text-slate-500 dark:text-slate-400">
//               <button
//                 type="button"
//                 onClick={() => {
//                   toast.info("You can add your phone number later in settings");
//                   if (returnUrl && !returnUrl.includes("/login") && !returnUrl.includes("/register")) {
//                     router.push(returnUrl);
//                   } else {
//                     const redirectPath = getRedirectPathByRole(user?.role || "TENANT");
//                     router.push(redirectPath);
//                   }
//                 }}
//                 className="text-emerald-600 hover:text-emerald-700 font-medium hover:underline"
//               >
//                 Skip for now
//               </button>
//             </p>
//           </form>
//         </div>

//         {/* Footer */}
//         <p className="text-center text-sm text-slate-400 dark:text-slate-500 mt-6">
//           Having trouble?{" "}
//           <Link href="/contact" className="text-emerald-600 hover:underline">
//             Contact Support
//           </Link>
//         </p>
//       </motion.div>
//     </div>
//   );
// }

// // Main page with Suspense
// export default function CompleteProfilePage() {
//   return (
//     <Suspense fallback={<CompleteProfileLoading />}>
//       <CompleteProfileContent />
//     </Suspense>
//   );
// }





"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Phone,
  MapPin,
  Building2,
  Home,
  Loader2,
  CheckCircle2,
  ArrowRight,
  User,
  Mail,
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import Logo from "@/components/global/logo";
import { completeUserProfile } from "@/actions/completeProfile";

// Ugandan Districts
const ugandanDistricts = [
  "Kampala", "Wakiso", "Mukono", "Jinja", "Mbale", "Gulu", "Lira", "Mbarara",
  "Masaka", "Entebbe", "Fort Portal", "Kabale", "Soroti", "Arua", "Tororo",
  "Iganga", "Mityana", "Hoima", "Kasese", "Masindi", "Pallisa", "Kumi",
  "Kapchorwa", "Busia", "Bugiri", "Kamuli", "Kayunga", "Luwero", "Nakasongola",
  "Mpigi", "Butambala", "Gomba", "Kalangala", "Kyankwanzi", "Rakai", "Lyantonde",
  "Bukomansimbi", "Kalungu", "Lwengo", "Sembabule", "Buvuma", "Buikwe",
].sort();

// Loading component
function CompleteProfileLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
        <p className="text-slate-500 dark:text-slate-400">Loading...</p>
      </div>
    </div>
  );
}

// Main content
function CompleteProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const returnUrl = searchParams.get("returnUrl");

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    district: "",
    city: "",
    address: "",
  });

  // Redirect if no email provided
  useEffect(() => {
    if (!email) {
      toast.error("Invalid access. Please register first.");
      router.push("/register");
    }
  }, [email, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await completeUserProfile({
        email,
        district: formData.district || undefined,
        city: formData.city || undefined,
        address: formData.address || undefined,
      });

      if (!result.success) {
        throw new Error(result.error || "Failed to update profile");
      }

      toast.success("Profile completed! Please login to continue.");

      // Redirect to login page
      const loginUrl = returnUrl
        ? `/login?returnUrl=${encodeURIComponent(returnUrl)}`
        : "/login";
      router.push(loginUrl);
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    toast.info("You can complete your profile later in settings.");
    const loginUrl = returnUrl
      ? `/login?returnUrl=${encodeURIComponent(returnUrl)}`
      : "/login";
    router.push(loginUrl);
  };

  if (!email) {
    return <CompleteProfileLoading />;
  }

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
        className="relative w-full max-w-lg"
      >
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl shadow-slate-200/50 dark:shadow-slate-900/50 p-8 sm:p-10">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <Logo size="lg" />
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-emerald-600" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              Complete Your Profile
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Add a few more details to help us serve you better
            </p>
          </div>

          {/* User Email Display */}
          <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                <Mail className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Registered email</p>
                <p className="font-medium text-slate-900 dark:text-white">{email}</p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto" />
            </div>
          </div>

          {/* Progress indicator */}
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                ✓
              </div>
              <span className="text-xs text-slate-500 hidden sm:inline">Register</span>
            </div>
            <div className="flex-1 h-1 bg-emerald-500 rounded" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                ✓
              </div>
              <span className="text-xs text-slate-500 hidden sm:inline">Verify</span>
            </div>
            <div className="flex-1 h-1 bg-emerald-500 rounded" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                3
              </div>
              <span className="text-xs text-emerald-600 font-medium hidden sm:inline">Profile</span>
            </div>
            <div className="flex-1 h-1 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-400 text-sm font-medium">
                4
              </div>
              <span className="text-xs text-slate-400 hidden sm:inline">Login</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* District */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                District
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 appearance-none cursor-pointer"
                >
                  <option value="">Select your district</option>
                  {ugandanDistricts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* City/Town */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                City / Town
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g., Kampala Central"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Street Address
              </label>
              <div className="relative">
                <Home className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="e.g., Plot 45, Kira Road"
                  rows={2}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  Complete & Login
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {/* Skip Link */}
            <p className="text-center">
              <button
                type="button"
                onClick={handleSkip}
                className="text-sm text-slate-500 hover:text-emerald-600 font-medium transition-colors"
              >
                Skip for now →
              </button>
            </p>
          </form>

          {/* Info */}
          <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
            This information helps landlords and property managers serve you better.
            You can update it anytime in your settings.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// Main page with Suspense
export default function CompleteProfilePage() {
  return (
    <Suspense fallback={<CompleteProfileLoading />}>
      <CompleteProfileContent />
    </Suspense>
  );
}