import { useState } from "react"
import type {
  PagerViewOnPageScrollEvent,
  PagerViewOnPageSelectedEvent,
} from "react-native-pager-view"
import { useSharedValue } from "react-native-reanimated"

export const usePagerView = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  const activePosition = useSharedValue(0)

  const onPageScroll = ({ nativeEvent }: PagerViewOnPageScrollEvent) => {
    "worklet"

    activePosition.value = nativeEvent.offset + nativeEvent.position
  }

  const onPageSelected = (event: PagerViewOnPageSelectedEvent) => {
    const { position } = event.nativeEvent

    if (position !== activeIndex) {
      setActiveIndex(position)
    }
  }

  return {
    activePosition,
    activeIndex,
    onPageScroll,
    onPageSelected,
  }
}
