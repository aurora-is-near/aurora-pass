import { useCallback, useEffect } from "react"
import { useLinkTo } from "@react-navigation/native"
import { getBranchIoDeepLinkPath } from "../branch"

export const useBranchIoDeepLink = () => {
  const linkTo = useLinkTo()

  const processDeepLink = useCallback(async () => {
    const deepLinkPath = await getBranchIoDeepLinkPath()

    if (typeof deepLinkPath === "string") {
      linkTo(deepLinkPath)
    }
  }, [linkTo])

  useEffect(() => {
    void processDeepLink()
  }, [processDeepLink])
}
