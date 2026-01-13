"use server";

// Add this function to your existing auth.actions.ts file

import axios from "axios";

const API_URL = process.env.API_URL || "http://localhost:8000/api/v1";

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Complete user profile without session (during registration flow)
 * This is called after email verification, before login
 */
export async function completeUserProfile(data: {
  email: string;
  district?: string;
  city?: string;
  address?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await api.patch("/auth/complete-profile", data);

    if (response.data.success) {
      return { success: true };
    }

    return {
      success: false,
      error: response.data.error || "Failed to update profile",
    };
  } catch (error: any) {
    console.error("Complete profile error:", error);

    if (error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }

    return {
      success: false,
      error: "Failed to update profile. Please try again.",
    };
  }
}