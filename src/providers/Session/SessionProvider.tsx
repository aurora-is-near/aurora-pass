import type { AuthUser, Session } from '@supabase/supabase-js';
import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { useQueryClient } from 'react-query';
import { supabase } from '../../supabase';
import { deleteNonces } from '../../utils/localNonces';

interface ISessionContext {
  session: Session | null;
  user?: AuthUser;
  refreshSession: () => Promise<Session | null>;
  endSession: () => Promise<void>;
}

type SessionProviderProps = {
  children: React.ReactNode;
};

const KEYCHAIN_KEY = 'total-rehab-keychain-v1';

export const safeParseJSON = (value: string) => {
  try {
    return JSON.parse(value);
  } catch (err) {
    return;
  }
};

export const SessionContext = React.createContext<ISessionContext>({
  session: null,
  refreshSession: () =>
    new Promise((resolve) => {
      resolve(null);
    }),
  endSession: () =>
    new Promise((resolve) => {
      resolve();
    }),
});

export const SessionProvider: React.FC<SessionProviderProps> = ({
  children,
}) => {
  const [session, setSession] = useState<Session | null>(null);
  const queryClient = useQueryClient();

  const refreshSession = useCallback(async () => {
    if (!session) {
      return null;
    }

    const {
      data: { session: newSession },
    } = await supabase.auth.setSession(session);

    setSession(newSession);

    return newSession;
  }, [session]);

  const endSession = useCallback(async () => {
    await supabase.auth.signOut();
    queryClient.clear(); // Clear the React Query cache
    await deleteNonces() // Reset local nonces.
    setSession(null);
  }, [queryClient]);

  const loadPreviousSession = async () => {
    const keychainValue = await SecureStore.getItemAsync(KEYCHAIN_KEY);

    if (!keychainValue) {
      return supabase.auth.getSession();
    }

    const previousSession: Session = safeParseJSON(keychainValue);

    if (!previousSession) {
      return supabase.auth.getSession();
    }

    return supabase.auth.setSession(previousSession);
  };

  const loadInitialSession = useCallback(async () => {
    const { data } = await loadPreviousSession();

    if (data?.session) {
      setSession(data.session);
    }
  }, []);

  useEffect(() => {
    void loadInitialSession();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      void SecureStore.setItemAsync(KEYCHAIN_KEY, JSON.stringify(newSession));
    });

    return () => {
      subscription.unsubscribe()
    }
  }, [loadInitialSession]);

  const ctx = useMemo(
    (): ISessionContext => ({
      session,
      refreshSession,
      endSession, user: session?.user,
    }),
    [session, refreshSession, endSession],
  );

  return (
    <SessionContext.Provider value={ctx}>{children}</SessionContext.Provider>
  );
};

export const useSession = () => {
  const context = useContext(SessionContext)

  if (!context) {
    throw new Error("useSession must be used within SessionContext")
  }

  return context
}
