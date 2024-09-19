import { useMutation, useQuery, useQueryClient } from "react-query"
import { useEffect } from "react"
import { useSession } from "../providers/SessionProvider"
import { supabase } from "../supabase"
import { UserProfile } from "../types/custom"
import { useAuroraPassApi } from "./useAuroraPassApi"

type PartialProfile = {
  wallet_address?: string | null
  marketing_opt_out?: boolean
}

const getProfile = async (
  userId: string | null | undefined
): Promise<UserProfile | undefined | null> => {
  if (userId === undefined) {
    return undefined
  }

  if (userId === null) {
    return null
  }

  const { data, error } = await supabase
    .from("profile")
    .select()
    .eq("user_guid", userId)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  if (!data) {
    return undefined
  }

  return data as UserProfile
}

const updateProfile = async (
  profile: PartialProfile,
  userId?: string
): Promise<UserProfile> => {
  if (!userId) {
    throw new Error("A user GUID must be provided to update their profile")
  }

  const { error, data } = await supabase
    .from("profile")
    .update(profile)
    .eq("user_guid", userId)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as UserProfile
}

const deleteProfile = async (userId?: string): Promise<void> => {
  if (!userId) {
    throw new Error("A user GUID must be provided to update their profile")
  }

  const { error } = await supabase
    .from("profile")
    .delete()
    .eq("user_guid", userId)

  if (error) {
    throw new Error(error.message)
  }
}

export const useUserProfile = () => {
  const { session } = useSession()
  const { id } = session?.user ?? {}
  const cacheKey = [
    "user-profile",
    id,
    session === null
      ? "loading"
      : session === undefined
      ? "no-session"
      : "loaded",
  ]
  const queryClient = useQueryClient()
  const { initialiseUser } = useAuroraPassApi()

  const {
    data: userProfile,
    isLoading: isLoadingUserProfile,
    isError,
  } = useQuery(cacheKey, () => getProfile(session === null ? null : id), {
    initialData: null,
  })

  const isLoading = (userProfile === null && !isError) || isLoadingUserProfile

  const isUserProfileComplete = !!userProfile?.borealis_api_token

  const { mutate: updateUserProfile, isLoading: isUpdatingProfile } =
    useMutation((profile: PartialProfile) => updateProfile(profile, id), {
      onSuccess: (data: UserProfile) => {
        queryClient.setQueryData(cacheKey, data)
      },
    })

  const { mutate: deleteUserProfile } = useMutation(() => deleteProfile(id), {
    onSuccess: () => {
      queryClient.removeQueries(cacheKey)
    },
  })

  useEffect(() => {
    if (!userProfile) {
      return
    }

    void initialiseUser()
  }, [userProfile, initialiseUser])

  return {
    userProfile,
    isUserProfileComplete,
    updateUserProfile,
    deleteUserProfile,
    isLoadingUserProfile: isLoading || isUpdatingProfile,
  }
}
