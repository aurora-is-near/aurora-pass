import { useMutation, useQuery } from 'react-query';
import { useContext } from 'react';
import { SessionContext } from '../providers/Session/SessionProvider';
import { supabase } from '../supabase';
import { UserProfile } from '../types/custom';

type PartialProfile = { wallet_address?: string | null };

const getUser = async (userId?: string): Promise<UserProfile> => {
  if (!userId) {
    throw new Error('A user GUID must be provided to retrieve their profile');
  }

  const { data, error } = await supabase
    .from('profile')
    .select()
    .eq('user_guid', userId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error(`No user found with GUID ${userId}`);
  }

  return data as UserProfile;
}

const updateUser = async (
  profile: PartialProfile,
  userId?: string,
) => {
  if (!userId) {
    throw new Error('A user GUID must be provided to update their profile');
  }

  const { error } = await supabase
    .from('profile')
    .update(profile)
    .eq('user_guid', userId)
    .single();

  if (error) {
    throw new Error(error.message);
  }
}

export const useUserProfile = () => {
  const { session } = useContext(SessionContext);
  const { id } = session?.user ?? {};

  const query = useQuery(['user-profile'], () => getUser(id), {
    enabled: !!id,
  });

  const { mutate: updateUserProfile } = useMutation((profile: PartialProfile) =>
    updateUser(profile, id), {
      onSuccess: () => {
        query.refetch();
      }
    });

  return {
    userProfile: query.data ?? null,
    updateUserProfile,
    query,
  };
};
