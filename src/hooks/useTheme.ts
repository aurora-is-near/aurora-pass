import { useMemo } from "react"
import tw from "../utils/tw"

const useTheme = () => {
  const config = useMemo(() => tw, [])

  return config.theme
}

export default useTheme
