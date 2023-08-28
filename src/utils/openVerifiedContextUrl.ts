import { Verify } from "@walletconnect/types"
import * as Linking from "expo-linking"

export const openVerifiedContextUrl = async (verifyContext: Verify.Context) => {
  if (!verifyContext.verified.origin) {
    return
  }

  Linking.openURL(verifyContext.verified.origin)
}
