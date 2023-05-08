import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { ApiError, Session, User } from '@supabase/gotrue-js';
import * as Linking from 'expo-linking';
import { QueryObserverResult, RefetchOptions, useQuery } from 'react-query';
import supabase from '../utils/supabase';
import { getRefreshTokenFromUrl } from '../utils/helpers';
import { deleteNonces } from '../utils/localNonces';

type UseAuthContextType = {
  user: FinalUser | null | false;
  signIn: (refreshToken: string) => Promise<void>;
  signOut: () => Promise<{ error: ApiError | null }>;
  refetchUser: (
    arg0?: RefetchOptions,
  ) => Promise<QueryObserverResult<false | FinalUser | null>>;
};

type FinalUser = {
  id: string;
  email: string;
  api_token: null | string;
  nonce: string;
  accounts: { address: string }[];
};

type AuthUser = User | null | false;

export const UseAuthContext = createContext({} as UseAuthContextType);

export const useAuth = () => {
  const context = useContext(UseAuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthContext');
  }

  return context;
};

const getUserData = async (
  user: AuthUser,
): Promise<FinalUser | null | false> => {
  if (!user) {
    return user;
  }

  const { data, error } = await supabase
    .from('users')
    .select(
      `
      id,
      email,
      api_token,
      nonce,
      accounts(
        address
      )`,
    )
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    return false;
  }

  return data || null;
};

export const UseAuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser>(null); // null = loading, false = not logged in
  const userQuery = useQuery(['user', user], () => getUserData(user));
  const finalUser = !user ? user : userQuery.data ? userQuery.data : null;

  const url = Linking.useURL();

  const signIn = async (refreshToken: string) => {
    await supabase.auth.signIn({
      refreshToken,
    });
  };

  useEffect(() => {
    (async () => {
      if (!url) {
        return;
      }

      const refreshToken = getRefreshTokenFromUrl(url);

      if (!refreshToken) {
        return;
      }

      await signIn(refreshToken);
    })();
  }, [url]);

  const handleUserUpdate = (session: Session | null) => {
    if (session?.user) {
      setUser(session.user);
    } else {
      setUser(false);
    }
  };

  useEffect(() => {
    (async () => {
      const session = supabase.auth.session();

      handleUserUpdate(session);

      const { data: authListener } = supabase.auth.onAuthStateChange(
        (_event, session) => handleUserUpdate(session),
      );

      return () => authListener?.unsubscribe();
    })();
  }, []);

  const signOut = async () => {
    await deleteNonces(); // Reset local nonces.

    return supabase.auth.signOut();
  };

  return (
    <UseAuthContext.Provider
      value={{
        user: finalUser,
        signIn,
        signOut,
        refetchUser: userQuery.refetch,
      }}>
      {children}
    </UseAuthContext.Provider>
  );
};
