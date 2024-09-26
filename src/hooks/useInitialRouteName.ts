import { useMemo } from "react"
import { useUserProfile } from "./useUserProfile"

type InitialRouteName = "Onboarding" | "WalletCreation" | "HomeTabs"

export const useInitialRouteName = () => {
  const { userProfile, isLoading } = useUserProfile()

  const initialRouteName = useMemo((): InitialRouteName => {
    if (!userProfile) {
      return "Onboarding"
    }

    if (!userProfile?.wallet_address) {
      return "WalletCreation"
    }

    return "HomeTabs"
  }, [userProfile])

  return { initialRouteName, isLoading }
}
