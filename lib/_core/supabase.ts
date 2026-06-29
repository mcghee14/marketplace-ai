import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/**
 * Supabase Client Configuration
 *
 * This module provides a centralized Supabase client for authentication and database operations.
 * It handles token persistence across app restarts using SecureStore (native) or localStorage (web).
 *
 * Environment Variables Required:
 * - SUPABASE_URL: Your Supabase project URL
 * - SUPABASE_ANON_KEY: Supabase anonymous public key
 *
 * Get these from: https://app.supabase.com → Project Settings → API Keys
 */

const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn(
    "⚠️  Supabase credentials not configured. Auth features will not work. " +
      "Set SUPABASE_URL and SUPABASE_ANON_KEY in .env.local"
  );
}

/**
 * Custom storage adapter for Supabase
 * Uses SecureStore on native platforms (iOS/Android) and localStorage on web
 */
const supabaseStorage = {
  getItem: async (key: string) => {
    try {
      if (Platform.OS === "web") {
        return localStorage.getItem(key);
      }
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error(`Failed to get item from storage: ${key}`, error);
      return null;
    }
  },
  setItem: async (key: string, value: string) => {
    try {
      if (Platform.OS === "web") {
        localStorage.setItem(key, value);
      } else {
        await SecureStore.setItemAsync(key, value);
      }
    } catch (error) {
      console.error(`Failed to set item in storage: ${key}`, error);
    }
  },
  removeItem: async (key: string) => {
    try {
      if (Platform.OS === "web") {
        localStorage.removeItem(key);
      } else {
        await SecureStore.deleteItemAsync(key);
      }
    } catch (error) {
      console.error(`Failed to remove item from storage: ${key}`, error);
    }
  },
};

/**
 * Initialize Supabase client with custom storage
 * This ensures authentication tokens persist across app restarts
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: supabaseStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

/**
 * Type exports for database schema
 * These are generated from your Supabase project
 */
export type Database = any; // TODO: Generate from Supabase CLI

/**
 * Supabase Authentication Methods
 * These are the primary authentication functions used throughout the app
 */

/**
 * Sign up with email and password
 * Creates a new user account and automatically logs them in
 */
export async function signUpWithEmail(email: string, password: string, name: string) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          avatar_url: null,
        },
      },
    });

    if (error) throw error;

    // Create user profile in database
    if (data.user) {
      await supabase.from("profiles").insert({
        id: data.user.id,
        name,
        email,
        avatar_url: null,
        created_at: new Date(),
      });
    }

    return { user: data.user, session: data.session };
  } catch (error) {
    console.error("Signup error:", error);
    throw error;
  }
}

/**
 * Sign in with email and password
 */
export async function signInWithEmail(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    return { user: data.user, session: data.session };
  } catch (error) {
    console.error("Sign in error:", error);
    throw error;
  }
}

/**
 * Sign in with Apple
 * Requires Apple OAuth credentials configured in Supabase
 */
export async function signInWithApple() {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "apple",
      options: {
        redirectTo: `${process.env.SUPABASE_URL}/auth/v1/callback`,
      },
    });

    if (error) throw error;

    return data;
  } catch (error) {
    console.error("Apple sign-in error:", error);
    throw error;
  }
}

/**
 * Sign in with Google
 *
 * TODO: GOOGLE OAUTH INTEGRATION
 * This function will be enabled when Google OAuth credentials are provided.
 *
 * Required Environment Variables:
 * - GOOGLE_OAUTH_CLIENT_ID: From Google Cloud Console
 * - GOOGLE_OAUTH_CLIENT_SECRET: From Google Cloud Console (optional for mobile)
 *
 * Setup Instructions:
 * 1. Go to https://console.cloud.google.com
 * 2. Create OAuth 2.0 credentials (Web application)
 * 3. Add authorized redirect URIs:
 *    - https://<SUPABASE_PROJECT_ID>.supabase.co/auth/v1/callback
 *    - exp://<EXPO_TUNNEL_URL> (for development)
 * 4. Copy Client ID and Client Secret to .env.local
 * 5. Uncomment the code below
 *
 * Once credentials are available, simply uncomment and the function will work.
 */
export async function signInWithGoogle() {
  try {
    // TODO: Uncomment when GOOGLE_OAUTH_CLIENT_ID is available
    /*
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${process.env.SUPABASE_URL}/auth/v1/callback`,
      },
    });

    if (error) throw error;

    return data;
    */

    console.warn(
      "Google OAuth not yet configured. Please provide GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET in .env.local"
    );
    throw new Error("Google OAuth credentials not configured");
  } catch (error) {
    console.error("Google sign-in error:", error);
    throw error;
  }
}

/**
 * Sign out the current user
 */
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error("Sign out error:", error);
    throw error;
  }
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string) {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.SUPABASE_URL}/auth/v1/callback`,
    });

    if (error) throw error;
  } catch (error) {
    console.error("Password reset error:", error);
    throw error;
  }
}

/**
 * Update password
 */
export async function updatePassword(newPassword: string) {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
  } catch (error) {
    console.error("Update password error:", error);
    throw error;
  }
}

/**
 * Get current user session
 */
export async function getCurrentSession() {
  try {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) throw error;

    return session;
  } catch (error) {
    console.error("Get session error:", error);
    return null;
  }
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser() {
  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) throw error;

    return user;
  } catch (error) {
    console.error("Get user error:", error);
    return null;
  }
}

/**
 * Listen to authentication state changes
 * Used to update app state when user logs in/out
 */
export function onAuthStateChange(callback: (event: string, session: any) => void) {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });

  return data?.subscription?.unsubscribe;
}
