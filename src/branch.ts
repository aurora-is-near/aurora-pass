import { Platform } from "react-native"
import branch, { BranchParams } from "react-native-branch"

// https://help.branch.io/using-branch/docs/creating-a-deep-link#deep-linking
export const getBranchIoDeepLinkPathFromParams = (params: BranchParams) => {
  if (Platform.OS === "android" && params.$android_deeplink_path) {
    return params.$android_deeplink_path
  }

  if (Platform.OS === "ios" && params.$ios_deeplink_path) {
    return params.$ios_deeplink_path
  }

  return params.$ios_deeplink_path
}

export const getBranchIoDeepLinkPath = async () => {
  // Get Branch.io params from initial install.
  const [firstParams, latestParams] = await Promise.all([
    branch.getFirstReferringParams(),
    branch.getLatestReferringParams(),
  ])

  return (
    getBranchIoDeepLinkPathFromParams(firstParams) ??
    getBranchIoDeepLinkPathFromParams(latestParams)
  )
}
