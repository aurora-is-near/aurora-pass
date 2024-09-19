import { type FC } from "react"
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated"
import { View, type ViewStyle } from "react-native"

interface CarouselPaginationProps {
  width: number
  activePosition: SharedValue<number>
  numberOfItems: number
}

const DOT_GAP = 8

export const CarouselPagination: FC<CarouselPaginationProps> = ({
  width,
  activePosition,
  numberOfItems,
}) => {
  const dotWidth = (width - DOT_GAP * numberOfItems) / numberOfItems

  const dotStyle = useAnimatedStyle(
    () => ({
      transform: [
        {
          translateX: interpolate(
            activePosition.value,
            [0, numberOfItems],
            [0, width]
          ),
        },
      ],
    }),
    [activePosition]
  )

  const sharedStyle: ViewStyle = {
    width: dotWidth,
  }

  return (
    <View className="flex-row mx-auto h-1" style={{ width }}>
      <Animated.View
        className="items-center absolute rounded-full h-1 bg-white z-50"
        style={[sharedStyle, dotStyle]}
      />
      {Array.from({ length: numberOfItems }, (_item, i) => {
        const isFirst = i === 0
        const isLast = i - 1 === numberOfItems

        return (
          <View
            key={i}
            className="items-center rounded-full bg-white/50"
            style={{
              ...sharedStyle,
              marginLeft: isFirst ? 0 : DOT_GAP / 2,
              marginRight: isLast ? 0 : DOT_GAP / 2,
            }}
          />
        )
      })}
    </View>
  )
}
