import { useCallback } from "react"
import Success from "../../components/Success"
import { navigationRef } from "../../utils/RootNavigation"

const Complete = () => {
  const onContinuePress = useCallback(() => {
    navigationRef.reset({ routes: [{ name: "HomeTabs" }] })
  }, [])

  return <Success heading="You're all done!" onContinue={onContinuePress} />
}

export default Complete
