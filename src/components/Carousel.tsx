import { type FC, useCallback, useRef, useState } from "react"
import {
  LayoutChangeEvent,
  Text,
  useWindowDimensions,
  View,
} from "react-native"
import { Image } from "expo-image"
import PagerView from "react-native-pager-view"
import Animated from "react-native-reanimated"
import { SafeAreaView } from "react-native-safe-area-context"
import { cssInterop } from "nativewind"
import { ResizeMode, Video } from "expo-av"
import { Circle, Defs, Mask, Rect, Svg } from "react-native-svg"
import { usePagerView } from "../hooks/usePagerView"
import Button from "./Button"
import AuroraTriangleGradient from "../icons/AuroraTriangleGradient"
import Container from "./Container"
import { CarouselPagination } from "./CarouselPagination"
import { COLORS } from "../constants/theme"

interface CarouselProps {
  continueButtonText?: string
  onContinueButtonPress?: () => void
  showAuroraLogo?: boolean
  items: {
    heading: string
    paragraph: string
    imageSrc?: string
  }[]
}

const AnimatedPager = Animated.createAnimatedComponent(PagerView)

cssInterop(AnimatedPager, {
  className: {
    target: "style",
  },
})
cssInterop(Video, {
  className: {
    target: "style",
  },
})

export const Carousel: FC<CarouselProps> = ({
  items,
  continueButtonText = "Continue",
  onContinueButtonPress,
  showAuroraLogo,
}: CarouselProps) => {
  const [headerHeight, setHeaderHeight] = useState(0)
  const { width } = useWindowDimensions()
  const carouselRef = useRef<PagerView>(null)
  const { onPageScroll, onPageSelected, activePosition, activeIndex } =
    usePagerView()

  const isLastSlide = activeIndex === items.length - 1

  const goToNextSlide = async () => {
    if (isLastSlide) {
      onContinueButtonPress?.()

      return
    }

    carouselRef.current?.setPage(activeIndex + 1)
  }

  const onHeaderLayout = useCallback(({ nativeEvent }: LayoutChangeEvent) => {
    setHeaderHeight(nativeEvent.layout.height)
  }, [])

  return (
    <View className="flex-grow bg-slate-800">
      <View className="absolute top-0 aspect-square w-[200%] -left-1/2">
        <Video
          className="h-full w-full"
          source={require("../../assets/videos/aurora-borealis-background-blurred.mp4")}
          useNativeControls={false}
          resizeMode={ResizeMode.COVER}
          isLooping
          shouldPlay
        />
      </View>
      <AnimatedPager
        ref={carouselRef}
        className="flex-1"
        initialPage={0}
        onMoveShouldSetResponderCapture={() => true}
        onPageSelected={onPageSelected}
        onPageScroll={onPageScroll}
      >
        {items.map((item, index) => (
          <View className="flex-grow overflow-hidden" key={index}>
            <View className="relative flex-1 items-center justify-center">
              {item.imageSrc ? (
                <View
                  className="relative items-center flex-1 -left-1/2 w-[200%] overflow-hidden"
                  onLayout={onHeaderLayout}
                >
                  {/* An SVG is used here to create a transparent circle mask over
                  the video background, which helps create the curved grey
                  background colour in the bottom section of the slide. */}
                  <Svg
                    height="100%"
                    width="100%"
                    className="w-[200%] h-full -left-1/2 absolute top-0"
                  >
                    <Defs>
                      <Mask id="mask" x="0" y="0" height="100%" width="100%">
                        <Rect
                          height={width * 2}
                          width={width * 2}
                          fill="white"
                        />
                        <Circle
                          cx={width}
                          cy={headerHeight - width}
                          r={width}
                          fill={COLORS.slate[800]}
                        />
                      </Mask>
                    </Defs>
                    <Rect
                      height="100%"
                      width="100%"
                      fill={COLORS.slate[800]}
                      mask="url(#mask)"
                    />
                  </Svg>
                  <View className="w-full h-full overflow-hidden items-center rounded-b-full absolute top-0 left-0">
                    <View className="z-10 absolute -bottom-24 w-[263px] h-[424px] border-[10px] border-white/15 rounded-[26px]">
                      <Image className="w-full h-full" source={item.imageSrc} />
                    </View>
                  </View>
                </View>
              ) : (
                <View className="w-64 h-64 rounded-full bg-black/20" />
              )}
            </View>

            <View className="flex-shrink-0 bg-slate-800">
              <Container className="items-center justify-between flex-grow">
                {showAuroraLogo && (
                  <View className="items-center justify-center flex-shrink-0 w-20 h-20 -mt-10 rounded-full bg-slate-700">
                    <AuroraTriangleGradient height={40} width={40} />
                  </View>
                )}

                <View className="items-center mt-6">
                  <Text className="text-2xl leading-7 tracking-tighter text-center text-white font-sans-bold">
                    {item.heading}
                  </Text>
                  <View className="mt-3 min-h-[72px]">
                    <Text className="text-base text-center font-sans-medium text-white/80">
                      {item.paragraph}
                    </Text>
                  </View>
                </View>
              </Container>
            </View>
          </View>
        ))}
      </AnimatedPager>
      <SafeAreaView
        edges={["bottom", "left", "right"]}
        className="pb-4 bg-slate-800"
      >
        <Container className="mt-9">
          <CarouselPagination
            width={280}
            activePosition={activePosition}
            numberOfItems={items.length}
          />
          <Button className="w-full mt-9" onPress={goToNextSlide}>
            {isLastSlide ? continueButtonText : "Next"}
          </Button>
        </Container>
      </SafeAreaView>
    </View>
  )
}
