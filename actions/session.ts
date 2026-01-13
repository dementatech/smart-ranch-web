"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Types
interface User {
  id: string;
  userId?: number;
  email: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  phone?: string;
  role: string;
  imageUrl?: string;
  status?: string;
  emailVerified?: boolean;
  isApproved?: boolean;
}

interface Session {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

/**
 * Get the current session from cookies
 * Use this in server components to check auth state
 */
export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  
  const accessToken = cookieStore.get("accessToken")?.value;
  const userDataCookie = cookieStore.get("userData")?.value || cookieStore.get("user")?.value;
  
  if (!accessToken || !userDataCookie) {
    return null;
  }
  
  try {
    const user = JSON.parse(userDataCookie) as User;
    
    return {
      user,
      accessToken,
      refreshToken: cookieStore.get("refreshToken")?.value,
    };
  } catch (error) {
    // Invalid cookie data
    return null;
  }
}

/**
 * Check if user is authenticated
 * Returns true if session exists
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession();
  return !!session;
}

/**
 * Get current user from session
 * Returns null if not authenticated
 */
export async function getSessionUser(): Promise<User | null> {
  const session = await getSession();
  return session?.user || null;
}

/**
 * Require authentication - redirects to login if not authenticated
 * Use this at the top of protected pages/layouts
 */
export async function requireAuth(returnUrl?: string): Promise<Session> {
  const session = await getSession();
  
  if (!session) {
    const loginUrl = returnUrl 
      ? `/login?returnUrl=${encodeURIComponent(returnUrl)}`
      : "/login";
    redirect(loginUrl);
  }
  
  return session;
}

/**
 * Require specific role(s) - redirects if not authorized
 */
export async function requireRole(
  allowedRoles: string[], 
  returnUrl?: string
): Promise<Session> {
  const session = await requireAuth(returnUrl);
  
  if (!allowedRoles.includes(session.user.role)) {
    // Redirect to appropriate dashboard based on role
    redirect(getDashboardByRole(session.user.role));
  }
  
  return session;
}

/**
 * Logout user - clears all auth cookies
 */
export async function logoutUser(): Promise<{ success: boolean }> {
  const cookieStore = await cookies();
  
  // Clear all auth-related cookies
  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");
  cookieStore.delete("userData");
  cookieStore.delete("user");
  
  return { success: true };
}

/**
 * Get dashboard path based on user role
 */
export function getDashboardByRole(role: string): string {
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