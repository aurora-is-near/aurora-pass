import { useMemo } from "react"
import { useUserProfile } from "./useUserProfile"

type InitialStackName = "Onboarding" | "WalletCreation" | "HomeTabs"

export const useInitialStackName = () => {
  const { userProfile, isLoading } = useUserProfile()

  const initialStackName = useMemo((): InitialStackName => {
    if (!userProfile) {
      return "Onboarding"
    }

    if (!userProfile?.wallet_address) {
      return "WalletCreation"
    }

    return "HomeTabs"
  }, [userProfile])

  return { initialStackName, isLoading }
}
