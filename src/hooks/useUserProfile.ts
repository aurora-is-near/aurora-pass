import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useEffect } from 'react';
import { useSession } from '../providers/SessionProvider';
import { supabase } from '../supabase';
import { UserProfile } from '../types/custom';
import useWalletConnect from './useWalletConnect';
import useWallet from './useWallet';

type PartialProfile = {
  wallet_address?: string | null;
  borealis_api_token?: string;
};

const getProfile = async (userId?: string): Promise<UserProfile> => {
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

const updateProfile = async (
  profile: PartialProfile,
  userId?: string,
): Promise<UserProfile> => {
  if (!userId) {
    throw new Error('A user GUID must be provided to update their profile');
  }

  const { error, data } = await supabase
    .from('profile')
    .update(profile)
    .eq('user_guid', userId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as UserProfile;
}

const deleteProfile = async (
  userId?: string,
): Promise<void> => {
  if (!userId) {
    throw new Error('A user GUID must be provided to update their profile');
  }

  const { error, data } = await supabase
    .from('profile')
    .delete()
    .eq('user_guid', userId);

  if (error) {
    throw new Error(error.message);
  }
}

export const useUserProfile = () => {
  const { session, endSession } = useSession()
  const { id } = session?.user ?? {};
  const cacheKey = ['user-profile', id];
  const queryClient = useQueryClient();
  const { deleteAllPairings } = useWalletConnect()
  const { deleteWallet } = useWallet()

  const query = useQuery(cacheKey, () => getProfile(id), {
    enabled: !!id,
  });

  const userProfile = query.data ?? null;
  const isUserProfileComplete = userProfile && userProfile.borealis_api_token;

  const { mutate: updateUserProfile } = useMutation((profile: PartialProfile) =>
    updateProfile(profile, id), {
      onSuccess: (data: UserProfile) => {
        queryClient.setQueryData(cacheKey, data);
      }
    });

  const { mutate: deleteUserProfile } = useMutation(() => deleteProfile(id), {
    onSuccess: () => {
      queryClient.removeQueries(cacheKey)
      deleteAllPairings()
      deleteWallet()
      endSession()
    }
  });

  useEffect(() => {
    if (!userProfile || isUserProfileComplete) {
      return;
    }

    if (!userProfile.borealis_api_token) {
      // TODO: Call Borealis for real API token
      updateUserProfile(({
        borealis_api_token: `fake-token-${Math.random().toString(36).slice(-8)}`,
      }))
    }
  }, [userProfile]);

  return {
    userProfile,
    isUserProfileComplete,
    updateUserProfile,
    deleteUserProfile,
    query,
  };
};
