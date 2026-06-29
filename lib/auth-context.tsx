import { createContext, useContext, useEffect, useState } from "react";
import { useAuthStore } from "./stores/auth-store";
import {
  signInWithEmail,
  signUpWithEmail,
  signInWithApple,
  signInWithGoogle,
  signOut as supabaseSignOut,
  getCurrentSession,
  onAuthStateChange,
} from "./_core/supabase";

interface AuthContextType {
  isLoading: boolean;
  isSignedIn: boolean;
  user: any | null;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, setUser, setToken, token } = useAuthStore();

  // Check if user is already logged in on app start and listen for auth changes
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const session = await getCurrentSession();
        if (session?.user) {
          setToken(session.access_token);
          setUser(session.user);
        }
      } catch (e) {
        console.error("Failed to restore session", e);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAsync();

    // Listen for auth state changes
    const unsubscribe = onAuthStateChange((event, session) => {
      if (session?.user) {
        setToken(session.access_token);
        setUser(session.user);
      } else {
        setToken(null);
        setUser(null);
      }
    });

    return () => {
      unsubscribe?.();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const { user: authUser, session } = await signInWithEmail(email, password);
      if (session) {
        setToken(session.access_token);
        setUser(authUser);
      }
    } catch (err: any) {
      const errorMessage = err?.message || "Login failed. Please try again.";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const { user: authUser, session } = await signUpWithEmail(email, password, name);
      if (session) {
        setToken(session.access_token);
        setUser(authUser);
      }
    } catch (err: any) {
      const errorMessage = err?.message || "Signup failed. Please try again.";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogleHandler = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await signInWithGoogle();
    } catch (err: any) {
      const errorMessage = err?.message || "Google sign-in failed. Please try again.";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithAppleHandler = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await signInWithApple();
    } catch (err: any) {
      const errorMessage = err?.message || "Apple sign-in failed. Please try again.";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const signOutHandler = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await supabaseSignOut();
      setToken(null);
      setUser(null);
    } catch (err: any) {
      const errorMessage = err?.message || "Sign out failed. Please try again.";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    isLoading,
    isSignedIn: !!token,
    user,
    error,
    signIn,
    signUp,
    signInWithGoogle: signInWithGoogleHandler,
    signInWithApple: signInWithAppleHandler,
    signOut: signOutHandler,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

/**
 * Hook to clear auth errors
 */
export function useClearAuthError() {
  const context = useContext(AuthContext);
  return () => {
    // Error will be cleared on next auth action
  };
}
