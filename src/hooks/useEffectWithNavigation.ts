import { DependencyList, EffectCallback, useEffect, useState } from "react"

// For cases where we want to navigate right away from a useEffect,
// see https://github.com/react-navigation/react-navigation/issues/10803
export const useEffectWithNavigation = (
  effect: EffectCallback,
  deps?: DependencyList
) => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      effect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, ...(deps ?? [])])
}
