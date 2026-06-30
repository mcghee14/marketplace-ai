import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase-client';
import { Session } from '@supabase/supabase-js';

interface AuthUser {
  id: string;
  email: string | undefined;
  displayName: string | undefined;
  avatar_url: string | undefined;
}

export function useSupabaseAuthV2() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setLoading(true);
        
        // Get current session
        const { data: { session: currentSession }, error: sessionError } = 
          await supabase.auth.getSession();
        
        if (sessionError) throw sessionError;
        
        setSession(currentSession);
        
        if (currentSession?.user) {
          setUser({
            id: currentSession.user.id,
            email: currentSession.user.email,
            displayName: currentSession.user.user_metadata?.display_name,
            avatar_url: currentSession.user.user_metadata?.avatar_url,
          });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to initialize auth';
        setError(message);
        console.error('[Auth] Initialization error:', err);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        setSession(newSession);
        
        if (newSession?.user) {
          setUser({
            id: newSession.user.id,
            email: newSession.user.email,
            displayName: newSession.user.user_metadata?.display_name,
            avatar_url: newSession.user.user_metadata?.avatar_url,
          });
        } else {
          setUser(null);
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Email/Password Sign Up
  const signUpWithEmail = useCallback(
    async (email: string, password: string, displayName?: string) => {
      try {
        setError(null);
        setLoading(true);

        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName || email.split('@')[0],
            },
          },
        });

        if (signUpError) throw signUpError;

        return { success: true, data };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Sign up failed';
        setError(message);
        console.error('[Auth] Sign up error:', err);
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Email/Password Sign In
  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      try {
        setError(null);
        setLoading(true);

        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;

        return { success: true, data };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Sign in failed';
        setError(message);
        console.error('[Auth] Sign in error:', err);
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Apple OAuth Sign In
  const signInWithApple = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);

      const { data, error: signInError } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: 'marketplace-ai://auth/callback',
        },
      });

      if (signInError) throw signInError;

      return { success: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Apple sign in failed';
      setError(message);
      console.error('[Auth] Apple sign in error:', err);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Google OAuth Sign In
  const signInWithGoogle = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);

      const { data, error: signInError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'marketplace-ai://auth/callback',
        },
      });

      if (signInError) throw signInError;

      return { success: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Google sign in failed';
      setError(message);
      console.error('[Auth] Google sign in error:', err);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Password Reset
  const resetPassword = useCallback(async (email: string) => {
    try {
      setError(null);
      setLoading(true);

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'marketplace-ai://auth/reset-password',
      });

      if (resetError) throw resetError;

      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Password reset failed';
      setError(message);
      console.error('[Auth] Password reset error:', err);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Update Password
  const updatePassword = useCallback(async (newPassword: string) => {
    try {
      setError(null);
      setLoading(true);

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) throw updateError;

      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Password update failed';
      setError(message);
      console.error('[Auth] Password update error:', err);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Sign Out
  const signOut = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);

      const { error: signOutError } = await supabase.auth.signOut();

      if (signOutError) throw signOutError;

      setSession(null);
      setUser(null);
      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign out failed';
      setError(message);
      console.error('[Auth] Sign out error:', err);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    session,
    user,
    loading,
    error,
    isAuthenticated: !!session?.user,
    signUpWithEmail,
    signInWithEmail,
    signInWithApple,
    signInWithGoogle,
    resetPassword,
    updatePassword,
    signOut,
  };
}
