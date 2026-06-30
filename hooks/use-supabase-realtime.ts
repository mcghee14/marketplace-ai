import { useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase-client';
import { useAuth } from './use-auth';

export function useSupabaseRealtime(
  table: string,
  onInsert?: (data: any) => void,
  onUpdate?: (data: any) => void,
  onDelete?: (data: any) => void
) {
  const { user } = useAuth();
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    if (!user) return;

    // Subscribe to real-time changes
    const subscription = supabase
      .channel(`${table}:user_id=eq.${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: table,
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          onInsert?.(payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: table,
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          onUpdate?.(payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: table,
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          onDelete?.(payload.old);
        }
      )
      .subscribe();

    subscriptionRef.current = subscription;

    return () => {
      subscription.unsubscribe();
    };
  }, [user, table, onInsert, onUpdate, onDelete]);

  const unsubscribe = useCallback(() => {
    subscriptionRef.current?.unsubscribe();
  }, []);

  return { unsubscribe };
}

export function useSupabaseSync(
  table: string,
  userId: string | undefined,
  onDataChange?: (data: any[]) => void
) {
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    if (!userId) return;

    // Subscribe to all changes for this user
    const subscription = supabase
      .channel(`${table}:sync:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: table,
          filter: `user_id=eq.${userId}`,
        },
        async (payload) => {
          // Fetch updated data
          const { data } = await supabase
            .from(table)
            .select('*')
            .eq('user_id', userId);
          
          onDataChange?.(data || []);
        }
      )
      .subscribe();

    subscriptionRef.current = subscription;

    return () => {
      subscription.unsubscribe();
    };
  }, [userId, table, onDataChange]);

  return {
    unsubscribe: () => subscriptionRef.current?.unsubscribe(),
  };
}
