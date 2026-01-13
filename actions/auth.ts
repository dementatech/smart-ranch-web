

// // app/actions/auth.ts
// "use server";

// import axios from "axios";
// import { revalidatePath } from "next/cache";
// import { cookies } from "next/headers";
// import { redirect } from "next/navigation";

// /** ========= Axios ========= **/
// const BASE_API_URL = process.env.API_URL || "";
// const api = axios.create({
//   baseURL: BASE_API_URL,
//   timeout: 10000,
//   headers: { "Content-Type": "application/json" },
// });

// /** ========= Types ========= **/
// export interface BackendUser {
//   id: string;
//   userId?: number;
//   email: string;
//   role: string;
//   firstName?: string;
//   lastName?: string;
//   name?: string;
//   phone?: string;
//   imageUrl?: string;
//   status?: string;
//   emailVerified?: boolean;
//   isApproved?: boolean;
//   createdAt?: string;
//   landlordProfile?: {
//     id: string;
//     landlordId: number;
//     status: string;
//     mouSigned: boolean;
//     isVerified: boolean;
//   } | null;
//   linkedAccounts?: string[];
// }

// interface AuthSuccessPayload {
//   user: BackendUser;
//   accessToken: string;
//   refreshToken: string;
//   needsPhone?: boolean;
// }

// interface AuthResponse {
//   success: boolean;
//   message?: string;
//   data?: AuthSuccessPayload;
//   error?: string;
//   code?: string;
// }

// interface RegisterData {
//   firstName: string;
//   lastName: string;
//   email: string;
//   phone: string;
//   password: string;
//   role?: string;
// }

// interface RegisterResponse {
//   success: boolean;
//   message?: string;
//   data?: {
//     userId: string;
//     email: string;
//     requiresApproval?: boolean;
//   };
//   error?: string;
// }

// export type UserStatus =
//   | "ACTIVE"
//   | "INACTIVE"
//   | "PENDING"
//   | "SUSPENDED"
//   | "DEACTIVATED"
//   | "BANNED";

// export type UpdateUserPayload = {
//   firstName?: string;
//   lastName?: string;
//   email?: string;
//   phone?: string;
//   role?: string;
//   status?: UserStatus;
//   imageUrl?: string;
//   emailVerified?: boolean;
//   isApproved?: boolean;
//   password?: string;
//   address?: string;
//   district?: string;
//   city?: string;
// };

// /** ========= Cookie Helpers ========= **/
// const setCookies = async (
//   accessToken: string,
//   refreshToken: string,
//   userData: BackendUser
// ) => {
//   const cookieStore = await cookies();

//   cookieStore.set("accessToken", accessToken, {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === "production",
//     sameSite: "lax",
//     maxAge: 60 * 60 * 24 * 7, // 7 days
//   });

//   cookieStore.set("refreshToken", refreshToken, {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === "production",
//     sameSite: "lax",
//     maxAge: 60 * 60 * 24 * 30, // 30 days
//   });

//   cookieStore.set("userData", JSON.stringify(userData), {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === "production",
//     sameSite: "lax",
//     maxAge: 60 * 60 * 24 * 7, // 7 days
//   });
// };

// const clearCookies = async () => {
//   const cookieStore = await cookies();
//   cookieStore.delete("accessToken");
//   cookieStore.delete("refreshToken");
//   cookieStore.delete("userData");
// };

// async function getAuthHeaderFromCookies() {
//   const cookieStore = await cookies();
//   const accessToken = cookieStore.get("accessToken")?.value;
//   return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
// }

// /** ========= REGISTRATION ========= **/

// /**
//  * Register a new user with credentials
//  */
// export async function registerUser(data: RegisterData): Promise<RegisterResponse> {
//   try {
//     const res = await api.post("/auth/register", data);
//     return {
//       success: true,
//       message: res.data.message,
//       data: res.data.data,
//     };
//   } catch (error: any) {
//     console.error("Register error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Registration failed. Please try again.",
//     };
//   }
// }

// /**
//  * Register a Field Officer
//  */
// export async function registerFieldOfficer(
//   data: Omit<RegisterData, "role">
// ): Promise<RegisterResponse> {
//   try {
//     const res = await api.post("/auth/register/field-officer", data);
//     return {
//       success: true,
//       message: res.data.message,
//       data: res.data.data,
//     };
//   } catch (error: any) {
//     console.error("Field officer register error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Registration failed. Please try again.",
//     };
//   }
// }

// /** ========= LOGIN ========= **/

// /**
//  * Login with email/phone and password
//  */
// export async function loginUser(data: {
//   email?: string;
//   phone?: string;
//   password: string;
// }): Promise<AuthResponse> {
//   try {
//     const res = await api.post("/auth/login", data);
//     const { user, accessToken, refreshToken } = res.data.data as AuthSuccessPayload;
//     await setCookies(accessToken, refreshToken, user);
//     return {
//       success: true,
//       message: res.data.message,
//       data: { user, accessToken, refreshToken },
//     };
//   } catch (error: any) {
//     console.error("Login error:", error?.response?.data || error);
//     const errorData = error?.response?.data;
//     return {
//       success: false,
//       error: errorData?.error || "Login failed. Please try again.",
//       code: errorData?.code,
//       data: errorData?.data,
//     };
//   }
// }

// /**
//  * Login/Register with Google OAuth
//  */
// export async function googleAuth(data: {
//   idToken: string;
//   role?: string;
// }): Promise<AuthResponse & { needsPhone?: boolean }> {
//   try {
//     const res = await api.post("/auth/google", data);
//     const { user, accessToken, refreshToken, needsPhone } =
//       res.data.data as AuthSuccessPayload;
//     await setCookies(accessToken, refreshToken, user);
//     return {
//       success: true,
//       message: res.data.message,
//       data: { user, accessToken, refreshToken, needsPhone },
//       needsPhone,
//     };
//   } catch (error: any) {
//     console.error("Google auth error:", error?.response?.data || error);
//     const errorData = error?.response?.data;
//     return {
//       success: false,
//       error: errorData?.error || "Google sign-in failed. Please try again.",
//       code: errorData?.code,
//     };
//   }
// }

// /**
//  * Add phone number for OAuth users
//  */
// export async function addPhoneNumber(phone: string): Promise<{
//   success: boolean;
//   data?: BackendUser;
//   error?: string;
// }> {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const res = await api.post("/auth/add-phone", { phone }, { headers });

//     // Update userData cookie with new phone
//     const cookieStore = await cookies();
//     const existingUserData = cookieStore.get("userData")?.value;
//     if (existingUserData) {
//       const userData = JSON.parse(existingUserData);
//       userData.phone = phone;
//       cookieStore.set("userData", JSON.stringify(userData), {
//         httpOnly: true,
//         secure: process.env.NODE_ENV === "production",
//         sameSite: "lax",
//         maxAge: 60 * 60 * 24 * 7,
//       });
//     }

//     return {
//       success: true,
//       data: res.data.data,
//     };
//   } catch (error: any) {
//     console.error("Add phone error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Failed to add phone number.",
//     };
//   }
// }

// /** ========= EMAIL VERIFICATION ========= **/

// /**
//  * Verify email with 6-digit code
//  */
// export async function verifyEmailAction(args: {
//   email: string;
//   code: string;
// }): Promise<AuthResponse & { pendingApproval?: boolean }> {
//   try {
//     const payload = {
//       email: args.email.trim().toLowerCase(),
//       code: String(args.code).trim(),
//     };

//     const res = await api.post("/auth/verify-email", payload);
//     const responseData = res.data.data;

//     // If tokens are returned (user doesn't need approval), set cookies
//     if (responseData?.accessToken) {
//       await setCookies(
//         responseData.accessToken,
//         responseData.refreshToken,
//         responseData.user
//       );
//       return {
//         success: true,
//         message: res.data.message,
//         data: responseData,
//       };
//     }

//     // User needs approval
//     return {
//       success: true,
//       message: res.data.message,
//       pendingApproval: responseData?.pendingApproval,
//     };
//   } catch (error: any) {
//     console.error("Verify email error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Verification failed.",
//     };
//   }
// }

// /**
//  * Resend verification code
//  */
// export async function resendVerificationAction(email: string): Promise<{
//   success: boolean;
//   message?: string;
//   error?: string;
// }> {
//   try {
//     const res = await api.post("/auth/resend-verification", {
//       email: email.trim().toLowerCase(),
//     });
//     return {
//       success: true,
//       message: res.data.message || "Verification code sent",
//     };
//   } catch (error: any) {
//     // Don't reveal if email exists or not
//     if (error?.response?.data?.error === "Email already verified") {
//       return {
//         success: false,
//         error: "Email already verified",
//       };
//     }
//     return {
//       success: true,
//       message: "If the email exists, a verification code has been sent",
//     };
//   }
// }

// /** ========= PASSWORD RESET ========= **/

// /**
//  * Request password reset email
//  */
// export async function forgotPassword(email: string): Promise<{
//   success: boolean;
//   message?: string;
// }> {
//   try {
//     await api.post("/auth/forgot-password", { email: email.trim().toLowerCase() });
//     return {
//       success: true,
//       message: "If that email exists, a reset link has been sent",
//     };
//   } catch (error) {
//     // Always return success to prevent email enumeration
//     console.error("Forgot password error:", error);
//     return {
//       success: true,
//       message: "If that email exists, a reset link has been sent",
//     };
//   }
// }

// /**
//  * Reset password with token
//  */
// export async function resetPassword(args: {
//   uid: string;
//   token: string;
//   newPassword: string;
// }): Promise<{ success: boolean; message?: string; error?: string }> {
//   try {
//     const res = await api.post("/auth/reset-password", args);
//     return {
//       success: true,
//       message: res.data.message || "Password updated successfully",
//     };
//   } catch (error: any) {
//     console.error("Reset password error:", error?.response?.data || error);
//     return {
//       success: false,
//       error:
//         error?.response?.data?.error ||
//         "Reset failed. Link may be invalid or expired.",
//     };
//   }
// }

// /**
//  * Change password (authenticated)
//  */
// export async function changePassword(args: {
//   currentPassword: string;
//   newPassword: string;
// }): Promise<{ success: boolean; message?: string; error?: string }> {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const res = await api.post("/auth/change-password", args, { headers });
//     return {
//       success: true,
//       message: res.data.message || "Password changed successfully",
//     };
//   } catch (error: any) {
//     console.error("Change password error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Failed to change password.",
//     };
//   }
// }

// /**
//  * Set password for OAuth users
//  */
// export async function setPassword(newPassword: string): Promise<{
//   success: boolean;
//   message?: string;
//   error?: string;
// }> {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const res = await api.post("/auth/set-password", { newPassword }, { headers });
//     return {
//       success: true,
//       message: res.data.message || "Password set successfully",
//     };
//   } catch (error: any) {
//     console.error("Set password error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Failed to set password.",
//     };
//   }
// }

// /** ========= SESSION & TOKEN ========= **/

// /**
//  * Get current session from cookies
//  */
// export async function getSession(): Promise<{
//   user: BackendUser;
//   accessToken: string;
// } | null> {
//   const cookieStore = await cookies();
//   const accessToken = cookieStore.get("accessToken");
//   const userData = cookieStore.get("userData");

//   if (!accessToken || !userData) return null;

//   try {
//     return {
//       user: JSON.parse(userData.value),
//       accessToken: accessToken.value,
//     };
//   } catch (e) {
//     console.error("Session parse error:", e);
//     return null;
//   }
// }

// /**
//  * Refresh access token
//  */
// export async function refreshAccessToken(): Promise<{
//   success: boolean;
//   accessToken?: string;
//   error?: string;
// }> {
//   try {
//     const cookieStore = await cookies();
//     const refreshToken = cookieStore.get("refreshToken")?.value;

//     if (!refreshToken) {
//       throw new Error("No refresh token found");
//     }

//     const res = await api.post("/auth/refresh", { refreshToken });
//     const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
//       res.data.data;

//     // Update cookies with new tokens
//     cookieStore.set("accessToken", newAccessToken, {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === "production",
//       sameSite: "lax",
//       maxAge: 60 * 60 * 24 * 7,
//     });

//     if (newRefreshToken) {
//       cookieStore.set("refreshToken", newRefreshToken, {
//         httpOnly: true,
//         secure: process.env.NODE_ENV === "production",
//         sameSite: "lax",
//         maxAge: 60 * 60 * 24 * 30,
//       });
//     }

//     return { success: true, accessToken: newAccessToken };
//   } catch (error: any) {
//     console.error("Token refresh error:", error?.response?.data || error);
//     await clearCookies();
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Session expired. Please login again.",
//     };
//   }
// }

// /** ========= LOGOUT ========= **/

// /**
//  * Logout user
//  */
// export async function logoutUser(): Promise<{
//   success: boolean;
//   error?: string;
// }> {
//   try {
//     const cookieStore = await cookies();
//     const refreshToken = cookieStore.get("refreshToken")?.value;

//     if (refreshToken) {
//       try {
//         await api.post("/auth/logout", { refreshToken });
//       } catch (e) {
//         // Ignore API errors during logout
//         console.error("Logout API error:", e);
//       }
//     }

//     await clearCookies();
//     return { success: true };
//   } catch (error) {
//     console.error("Logout error:", error);
//     await clearCookies();
//     return { success: true }; // Still clear cookies on error
//   }
// }

// /**
//  * Logout from all devices
//  */
// export async function logoutAllDevices(): Promise<{
//   success: boolean;
//   message?: string;
//   error?: string;
// }> {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     await api.post("/auth/logout-all", {}, { headers });
//     await clearCookies();
//     return {
//       success: true,
//       message: "Logged out from all devices",
//     };
//   } catch (error: any) {
//     console.error("Logout all error:", error?.response?.data || error);
//     await clearCookies();
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Failed to logout from all devices.",
//     };
//   }
// }

// /** ========= USER PROFILE ========= **/

// /**
//  * Fetch current user profile from API
//  */
// export async function fetchMe(): Promise<BackendUser | null> {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     if (!headers.Authorization) return null;

//     const res = await api.get("/auth/me", { headers });
//     const userData = res.data.data;

//     // Update userData cookie with fresh data
//     const cookieStore = await cookies();
//     cookieStore.set("userData", JSON.stringify(userData), {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === "production",
//       sameSite: "lax",
//       maxAge: 60 * 60 * 24 * 7,
//     });

//     return userData;
//   } catch (error: any) {
//     console.error("fetchMe error:", error?.response?.data || error);

//     // If unauthorized, try to refresh token
//     if (error?.response?.status === 401) {
//       const refreshed = await refreshAccessToken();
//       if (refreshed.success) {
//         return fetchMe(); // Retry after refresh
//       }
//     }

//     return null;
//   }
// }

// /**
//  * Update current user profile
//  */
// export async function updateProfile(
//   data: Partial<UpdateUserPayload>
// ): Promise<{ success: boolean; data?: BackendUser; error?: string }> {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const res = await api.patch("/auth/me", data, { headers });
//     const userData = res.data.data;

//     // Update userData cookie
//     const cookieStore = await cookies();
//     cookieStore.set("userData", JSON.stringify(userData), {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === "production",
//       sameSite: "lax",
//       maxAge: 60 * 60 * 24 * 7,
//     });

//     return {
//       success: true,
//       data: userData,
//     };
//   } catch (error: any) {
//     console.error("Update profile error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Failed to update profile.",
//     };
//   }
// }

// /** ========= ADMIN: USER MANAGEMENT ========= **/

// /**
//  * Get all users (Admin)
//  */
// export async function getAllUsers() {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const res = await api.get("/users", { headers });
//     return res.data;
//   } catch (error: any) {
//     console.error("getAllUsers error:", error?.response?.data || error);
//     throw new Error(error?.response?.data?.error || "Failed to fetch users");
//   }
// }

// /**
//  * Get user by ID
//  */
// export async function getUserById(userId: string) {
//   if (!userId) throw new Error("User ID is required");

//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const res = await api.get(`/users/${encodeURIComponent(userId)}`, { headers });
//     return res.data;
//   } catch (error: any) {
//     console.error("getUserById error:", error?.response?.data || error);
//     throw new Error(error?.response?.data?.error || "Failed to fetch user");
//   }
// }

// /**
//  * Create user (Admin)
//  */
// export async function createUser(data: RegisterData) {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const res = await api.post("/users", data, { headers });
//     revalidatePath("/dashboard/users");
//     return res.data;
//   } catch (error: any) {
//     console.error("createUser error:", error?.response?.data || error);
//     throw new Error(error?.response?.data?.error || "Failed to create user");
//   }
// }

// /**
//  * Update user by ID (Admin)
//  */
// export async function updateUserById(
//   userId: string,
//   updates: UpdateUserPayload
// ): Promise<{ success: boolean; data?: any; error?: string }> {
//   if (!userId) throw new Error("User ID is required");

//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const body = Object.fromEntries(
//       Object.entries(updates).filter(([, v]) => v !== undefined)
//     );

//     const res = await api.put(`/users/${encodeURIComponent(userId)}`, body, {
//       headers,
//     });

//     revalidatePath(`/dashboard/users/${userId}`);
//     revalidatePath(`/dashboard/users`);

//     return { success: true, data: res.data };
//   } catch (error: any) {
//     console.error("updateUserById error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Failed to update user",
//     };
//   }
// }

// /**
//  * Delete/Deactivate user (Admin)
//  */
// export async function deleteUser(userId: string): Promise<{
//   success: boolean;
//   message?: string;
//   error?: string;
// }> {
//   if (!userId) throw new Error("User ID is required");

//   try {
//     const headers = await getAuthHeaderFromCookies();
//     await api.delete(`/users/${encodeURIComponent(userId)}`, { headers });
//     revalidatePath("/dashboard/users");
//     return { success: true, message: "User deleted successfully" };
//   } catch (error: any) {
//     console.error("deleteUser error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Failed to delete user",
//     };
//   }
// }

// /**
//  * Approve user (Admin)
//  */
// export async function approveUser(userId: string): Promise<{
//   success: boolean;
//   message?: string;
//   error?: string;
// }> {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const res = await api.post(`/auth/approve/${userId}`, {}, { headers });
//     revalidatePath("/dashboard/users");
//     return {
//       success: true,
//       message: res.data.message || "User approved successfully",
//     };
//   } catch (error: any) {
//     console.error("approveUser error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Failed to approve user",
//     };
//   }
// }

// /**
//  * Suspend user (Admin)
//  */
// export async function suspendUser(
//   userId: string,
//   reason?: string
// ): Promise<{ success: boolean; message?: string; error?: string }> {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const res = await api.post(`/auth/suspend/${userId}`, { reason }, { headers });
//     revalidatePath("/dashboard/users");
//     return {
//       success: true,
//       message: res.data.message || "User suspended",
//     };
//   } catch (error: any) {
//     console.error("suspendUser error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Failed to suspend user",
//     };
//   }
// }

// /**
//  * Reactivate user (Admin)
//  */
// export async function reactivateUser(userId: string): Promise<{
//   success: boolean;
//   message?: string;
//   error?: string;
// }> {
//   try {
//     const headers = await getAuthHeaderFromCookies();
//     const res = await api.post(`/auth/reactivate/${userId}`, {}, { headers });
//     revalidatePath("/dashboard/users");
//     return {
//       success: true,
//       message: res.data.message || "User reactivated",
//     };
//   } catch (error: any) {
//     console.error("reactivateUser error:", error?.response?.data || error);
//     return {
//       success: false,
//       error: error?.response?.data?.error || "Failed to reactivate user",
//     };
//   }
// }

// /** ========= HELPER: Redirect by Role ========= **/

// export async function getRedirectPathByRole(role: string): Promise<string> {
//   switch (role) {
//     case "SUPER_ADMIN":
//     case "ADMIN":
//     case "MANAGER":
//       return "/admin/dashboard";
//     case "FIELD_OFFICER":
//       return "/officer/dashboard";
//     case "LANDLORD":
//       return "/landlord/dashboard";
//     case "TENANT":
//     default:
//       return "/dashboard";
//   }
// }




// app/actions/auth.ts
"use server";

import axios from "axios";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/** ========= Axios ========= **/
const BASE_API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "";

// Validate API URL on initialization
if (!BASE_API_URL) {
  console.warn("⚠️ API_URL environment variable is not set. API calls will fail.");
}

const api = axios.create({
  baseURL: BASE_API_URL,
  timeout: 30000, // 30 seconds for OAuth calls
  headers: { "Content-Type": "application/json" },
});

// Helper to check if API is configured
function ensureApiConfigured() {
  if (!BASE_API_URL) {
    throw new Error(
      "API_URL is not configured. Please set API_URL in your .env.local file (e.g., API_URL=http://localhost:5000/api/v1)"
    );
  }
}

/** ========= Types ========= **/
export interface BackendUser {
  id: string;
  userId?: number;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  phone?: string;
  imageUrl?: string;
  status?: string;
  emailVerified?: boolean;
  isApproved?: boolean;
  createdAt?: string;
  landlordProfile?: {
    id: string;
    landlordId: number;
    status: string;
    mouSigned: boolean;
    isVerified: boolean;
  } | null;
  linkedAccounts?: string[];
}

interface AuthSuccessPayload {
  user: BackendUser;
  accessToken: string;
  refreshToken: string;
  needsPhone?: boolean;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  data?: AuthSuccessPayload;
  error?: string;
  code?: string;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role?: string;
}

interface RegisterResponse {
  success: boolean;
  message?: string;
  data?: {
    userId: string;
    email: string;
    requiresApproval?: boolean;
  };
  error?: string;
}

export type UserStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "PENDING"
  | "SUSPENDED"
  | "DEACTIVATED"
  | "BANNED";

export type UpdateUserPayload = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  role?: string;
  status?: UserStatus;
  imageUrl?: string;
  emailVerified?: boolean;
  isApproved?: boolean;
  password?: string;
  address?: string;
  district?: string;
  city?: string;
};

/** ========= Cookie Helpers ========= **/
const setCookies = async (
  accessToken: string,
  refreshToken: string,
  userData: BackendUser
) => {
  const cookieStore = await cookies();

  cookieStore.set("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  cookieStore.set("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  cookieStore.set("userData", JSON.stringify(userData), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
};

const clearCookies = async () => {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");
  cookieStore.delete("userData");
};

async function getAuthHeaderFromCookies() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
}

/** ========= REGISTRATION ========= **/

/**
 * Register a new user with credentials
 */
export async function registerUser(data: RegisterData): Promise<RegisterResponse> {
  try {
    ensureApiConfigured();
    const res = await api.post("/auth/register", data);
    return {
      success: true,
      message: res.data.message,
      data: res.data.data,
    };
  } catch (error: any) {
    console.error("Register error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Registration failed. Please try again.",
    };
  }
}

/**
 * Register a Field Officer
 */
export async function registerFieldOfficer(
  data: Omit<RegisterData, "role">
): Promise<RegisterResponse> {
  try {
    const res = await api.post("/auth/register/field-officer", data);
    return {
      success: true,
      message: res.data.message,
      data: res.data.data,
    };
  } catch (error: any) {
    console.error("Field officer register error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Registration failed. Please try again.",
    };
  }
}

/** ========= LOGIN ========= **/

/**
 * Login with email/phone and password
 */
export async function loginUser(data: {
  email?: string;
  phone?: string;
  password: string;
}): Promise<AuthResponse> {
  try {
    const res = await api.post("/auth/login", data);
    const { user, accessToken, refreshToken } = res.data.data as AuthSuccessPayload;
    await setCookies(accessToken, refreshToken, user);
    return {
      success: true,
      message: res.data.message,
      data: { user, accessToken, refreshToken },
    };
  } catch (error: any) {
    console.error("Login error:", error?.response?.data || error);
    const errorData = error?.response?.data;
    return {
      success: false,
      error: errorData?.error || "Login failed. Please try again.",
      code: errorData?.code,
      data: errorData?.data,
    };
  }
}

/**
 * Login/Register with Google OAuth
 */
export async function googleAuth(data: {
  idToken: string;
  role?: string;
}): Promise<AuthResponse & { needsPhone?: boolean }> {
  try {
    const res = await api.post("/auth/google", data);
    const { user, accessToken, refreshToken, needsPhone } =
      res.data.data as AuthSuccessPayload;
    await setCookies(accessToken, refreshToken, user);
    return {
      success: true,
      message: res.data.message,
      data: { user, accessToken, refreshToken, needsPhone },
      needsPhone,
    };
  } catch (error: any) {
    console.error("Google auth error:", error?.response?.data || error);
    const errorData = error?.response?.data;
    return {
      success: false,
      error: errorData?.error || "Google sign-in failed. Please try again.",
      code: errorData?.code,
    };
  }
}

/**
 * Add phone number for OAuth users
 */
export async function addPhoneNumber(phone: string): Promise<{
  success: boolean;
  data?: BackendUser;
  error?: string;
}> {
  try {
    const headers = await getAuthHeaderFromCookies();
    const res = await api.post("/auth/add-phone", { phone }, { headers });

    // Update userData cookie with new phone
    const cookieStore = await cookies();
    const existingUserData = cookieStore.get("userData")?.value;
    if (existingUserData) {
      const userData = JSON.parse(existingUserData);
      userData.phone = phone;
      cookieStore.set("userData", JSON.stringify(userData), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return {
      success: true,
      data: res.data.data,
    };
  } catch (error: any) {
    console.error("Add phone error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to add phone number.",
    };
  }
}

/** ========= EMAIL VERIFICATION ========= **/

/**
 * Verify email with 6-digit code
 */
export async function verifyEmailAction(args: {
  email: string;
  code: string;
}): Promise<AuthResponse & { pendingApproval?: boolean }> {
  try {
    const payload = {
      email: args.email.trim().toLowerCase(),
      code: String(args.code).trim(),
    };

    const res = await api.post("/auth/verify-email", payload);
    const responseData = res.data.data;

    // If tokens are returned (user doesn't need approval), set cookies
    if (responseData?.accessToken) {
      await setCookies(
        responseData.accessToken,
        responseData.refreshToken,
        responseData.user
      );
      return {
        success: true,
        message: res.data.message,
        data: responseData,
      };
    }

    // User needs approval
    return {
      success: true,
      message: res.data.message,
      pendingApproval: responseData?.pendingApproval,
    };
  } catch (error: any) {
    console.error("Verify email error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Verification failed.",
    };
  }
}

/**
 * Resend verification code
 */
export async function resendVerificationAction(email: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const res = await api.post("/auth/resend-verification", {
      email: email.trim().toLowerCase(),
    });
    return {
      success: true,
      message: res.data.message || "Verification code sent",
    };
  } catch (error: any) {
    // Don't reveal if email exists or not
    if (error?.response?.data?.error === "Email already verified") {
      return {
        success: false,
        error: "Email already verified",
      };
    }
    return {
      success: true,
      message: "If the email exists, a verification code has been sent",
    };
  }
}

/** ========= PASSWORD RESET ========= **/

/**
 * Request password reset email
 */
export async function forgotPassword(email: string): Promise<{
  success: boolean;
  message?: string;
}> {
  try {
    await api.post("/auth/forgot-password", { email: email.trim().toLowerCase() });
    return {
      success: true,
      message: "If that email exists, a reset link has been sent",
    };
  } catch (error) {
    // Always return success to prevent email enumeration
    console.error("Forgot password error:", error);
    return {
      success: true,
      message: "If that email exists, a reset link has been sent",
    };
  }
}

/**
 * Reset password with token
 */
export async function resetPassword(args: {
  uid: string;
  token: string;
  newPassword: string;
}): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const res = await api.post("/auth/reset-password", args);
    return {
      success: true,
      message: res.data.message || "Password updated successfully",
    };
  } catch (error: any) {
    console.error("Reset password error:", error?.response?.data || error);
    return {
      success: false,
      error:
        error?.response?.data?.error ||
        "Reset failed. Link may be invalid or expired.",
    };
  }
}

/**
 * Change password (authenticated)
 */
export async function changePassword(args: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const headers = await getAuthHeaderFromCookies();
    const res = await api.post("/auth/change-password", args, { headers });
    return {
      success: true,
      message: res.data.message || "Password changed successfully",
    };
  } catch (error: any) {
    console.error("Change password error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to change password.",
    };
  }
}

/**
 * Set password for OAuth users
 */
export async function setPassword(newPassword: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const headers = await getAuthHeaderFromCookies();
    const res = await api.post("/auth/set-password", { newPassword }, { headers });
    return {
      success: true,
      message: res.data.message || "Password set successfully",
    };
  } catch (error: any) {
    console.error("Set password error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to set password.",
    };
  }
}

/** ========= SESSION & TOKEN ========= **/

/**
 * Get current session from cookies
 */
export async function getSession(): Promise<{
  user: BackendUser;
  accessToken: string;
} | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken");
  const userData = cookieStore.get("userData");

  if (!accessToken || !userData) return null;

  try {
    return {
      user: JSON.parse(userData.value),
      accessToken: accessToken.value,
    };
  } catch (e) {
    console.error("Session parse error:", e);
    return null;
  }
}

/**
 * Refresh access token
 */
export async function refreshAccessToken(): Promise<{
  success: boolean;
  accessToken?: string;
  error?: string;
}> {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refreshToken")?.value;

    if (!refreshToken) {
      throw new Error("No refresh token found");
    }

    const res = await api.post("/auth/refresh", { refreshToken });
    const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
      res.data.data;

    // Update cookies with new tokens
    cookieStore.set("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    if (newRefreshToken) {
      cookieStore.set("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return { success: true, accessToken: newAccessToken };
  } catch (error: any) {
    console.error("Token refresh error:", error?.response?.data || error);
    await clearCookies();
    return {
      success: false,
      error: error?.response?.data?.error || "Session expired. Please login again.",
    };
  }
}

/** ========= LOGOUT ========= **/

/**
 * Logout user
 */
export async function logoutUser(): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refreshToken")?.value;

    if (refreshToken) {
      try {
        await api.post("/auth/logout", { refreshToken });
      } catch (e) {
        // Ignore API errors during logout
        console.error("Logout API error:", e);
      }
    }

    await clearCookies();
    return { success: true };
  } catch (error) {
    console.error("Logout error:", error);
    await clearCookies();
    return { success: true }; // Still clear cookies on error
  }
}

/**
 * Logout from all devices
 */
export async function logoutAllDevices(): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const headers = await getAuthHeaderFromCookies();
    await api.post("/auth/logout-all", {}, { headers });
    await clearCookies();
    return {
      success: true,
      message: "Logged out from all devices",
    };
  } catch (error: any) {
    console.error("Logout all error:", error?.response?.data || error);
    await clearCookies();
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to logout from all devices.",
    };
  }
}

/** ========= USER PROFILE ========= **/

/**
 * Fetch current user profile from API
 */
export async function fetchMe(): Promise<BackendUser | null> {
  try {
    const headers = await getAuthHeaderFromCookies();
    if (!headers.Authorization) return null;

    const res = await api.get("/auth/me", { headers });
    const userData = res.data.data;

    // Update userData cookie with fresh data
    const cookieStore = await cookies();
    cookieStore.set("userData", JSON.stringify(userData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return userData;
  } catch (error: any) {
    console.error("fetchMe error:", error?.response?.data || error);

    // If unauthorized, try to refresh token
    if (error?.response?.status === 401) {
      const refreshed = await refreshAccessToken();
      if (refreshed.success) {
        return fetchMe(); // Retry after refresh
      }
    }

    return null;
  }
}

/**
 * Update current user profile
 */
export async function updateProfile(
  data: Partial<UpdateUserPayload>
): Promise<{ success: boolean; data?: BackendUser; error?: string }> {
  try {
    const headers = await getAuthHeaderFromCookies();
    const res = await api.patch("/auth/me", data, { headers });
    const userData = res.data.data;

    // Update userData cookie
    const cookieStore = await cookies();
    cookieStore.set("userData", JSON.stringify(userData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return {
      success: true,
      data: userData,
    };
  } catch (error: any) {
    console.error("Update profile error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to update profile.",
    };
  }
}

/** ========= ADMIN: USER MANAGEMENT ========= **/

/**
 * Get all users (Admin)
 */
export async function getAllUsers() {
  try {
    const headers = await getAuthHeaderFromCookies();
    const res = await api.get("/users", { headers });
    return res.data;
  } catch (error: any) {
    console.error("getAllUsers error:", error?.response?.data || error);
    throw new Error(error?.response?.data?.error || "Failed to fetch users");
  }
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string) {
  if (!userId) throw new Error("User ID is required");

  try {
    const headers = await getAuthHeaderFromCookies();
    const res = await api.get(`/users/${encodeURIComponent(userId)}`, { headers });
    return res.data;
  } catch (error: any) {
    console.error("getUserById error:", error?.response?.data || error);
    throw new Error(error?.response?.data?.error || "Failed to fetch user");
  }
}

/**
 * Create user (Admin)
 */
export async function createUser(data: RegisterData) {
  try {
    const headers = await getAuthHeaderFromCookies();
    const res = await api.post("/users", data, { headers });
    revalidatePath("/dashboard/users");
    return res.data;
  } catch (error: any) {
    console.error("createUser error:", error?.response?.data || error);
    throw new Error(error?.response?.data?.error || "Failed to create user");
  }
}

/**
 * Update user by ID (Admin)
 */
export async function updateUserById(
  userId: string,
  updates: UpdateUserPayload
): Promise<{ success: boolean; data?: any; error?: string }> {
  if (!userId) throw new Error("User ID is required");

  try {
    const headers = await getAuthHeaderFromCookies();
    const body = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v !== undefined)
    );

    const res = await api.put(`/users/${encodeURIComponent(userId)}`, body, {
      headers,
    });

    revalidatePath(`/dashboard/users/${userId}`);
    revalidatePath(`/dashboard/users`);

    return { success: true, data: res.data };
  } catch (error: any) {
    console.error("updateUserById error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to update user",
    };
  }
}

/**
 * Delete/Deactivate user (Admin)
 */
export async function deleteUser(userId: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  if (!userId) throw new Error("User ID is required");

  try {
    const headers = await getAuthHeaderFromCookies();
    await api.delete(`/users/${encodeURIComponent(userId)}`, { headers });
    revalidatePath("/dashboard/users");
    return { success: true, message: "User deleted successfully" };
  } catch (error: any) {
    console.error("deleteUser error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to delete user",
    };
  }
}

/**
 * Approve user (Admin)
 */
export async function approveUser(userId: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const headers = await getAuthHeaderFromCookies();
    const res = await api.post(`/auth/approve/${userId}`, {}, { headers });
    revalidatePath("/dashboard/users");
    return {
      success: true,
      message: res.data.message || "User approved successfully",
    };
  } catch (error: any) {
    console.error("approveUser error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to approve user",
    };
  }
}

/**
 * Suspend user (Admin)
 */
export async function suspendUser(
  userId: string,
  reason?: string
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const headers = await getAuthHeaderFromCookies();
    const res = await api.post(`/auth/suspend/${userId}`, { reason }, { headers });
    revalidatePath("/dashboard/users");
    return {
      success: true,
      message: res.data.message || "User suspended",
    };
  } catch (error: any) {
    console.error("suspendUser error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to suspend user",
    };
  }
}

/**
 * Reactivate user (Admin)
 */
export async function reactivateUser(userId: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const headers = await getAuthHeaderFromCookies();
    const res = await api.post(`/auth/reactivate/${userId}`, {}, { headers });
    revalidatePath("/dashboard/users");
    return {
      success: true,
      message: res.data.message || "User reactivated",
    };
  } catch (error: any) {
    console.error("reactivateUser error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to reactivate user",
    };
  }
}

/** ========= GET CURRENT USER ========= **/

/**
 * Get current authenticated user
 */
export async function getCurrentUser(): Promise<{
  success: boolean;
  data?: BackendUser;
  error?: string;
}> {
  try {
    const headers = await getAuthHeaderFromCookies();
    
    if (!headers.Authorization || headers.Authorization === "Bearer ") {
      return {
        success: false,
        error: "Not authenticated",
      };
    }

    const res = await api.get("/auth/me", { headers });
    
    return {
      success: true,
      data: res.data.data,
    };
  } catch (error: any) {
    console.error("Get current user error:", error?.response?.data || error);
    
    // If unauthorized, clear cookies
    if (error?.response?.status === 401) {
      const cookieStore = await cookies();
      cookieStore.delete("accessToken");
      cookieStore.delete("refreshToken");
      cookieStore.delete("userData");
    }

    return {
      success: false,
      error: error?.response?.data?.error || "Failed to get user",
    };
  }
}

/** ========= COMPLETE PROFILE ========= **/

/**
 * Complete profile for OAuth users (add phone, address, etc.)
 */
export async function completeProfile(data: {
  phone: string;
  address?: string;
  district?: string;
  city?: string;
}): Promise<{
  success: boolean;
  data?: BackendUser;
  error?: string;
}> {
  try {
    const headers = await getAuthHeaderFromCookies();
    
    if (!headers.Authorization || headers.Authorization === "Bearer ") {
      return {
        success: false,
        error: "Not authenticated",
      };
    }

    const res = await api.patch("/auth/me", data, { headers });

    // Update userData cookie with new data
    const cookieStore = await cookies();
    const existingUserData = cookieStore.get("userData")?.value;
    
    if (existingUserData) {
      const userData = JSON.parse(existingUserData);
      const updatedUserData = { ...userData, ...res.data.data };
      
      cookieStore.set("userData", JSON.stringify(updatedUserData), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return {
      success: true,
      data: res.data.data,
    };
  } catch (error: any) {
    console.error("Complete profile error:", error?.response?.data || error);
    return {
      success: false,
      error: error?.response?.data?.error || "Failed to update profile",
    };
  }
}

/** ========= HELPER: Redirect by Role ========= **/

/**
 * Get redirect path based on user role
 * Note: This is a helper function, use getRedirectPath for server action
 */
export async function getRedirectPath(role: string): Promise<string> {
  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
    case "MANAGER":
      return "/admin/dashboard";
    case "FIELD_OFFICER":
      return "/officer/dashboard";
    case "LANDLORD":
      return "/landlord/dashboard";
    case "TENANT":
    default:
      return "/dashboard";
  }
}