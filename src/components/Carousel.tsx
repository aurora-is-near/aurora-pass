import { type FC, useRef } from "react"
import { Text, View } from "react-native"
import { Image } from "expo-image"
import PagerView from "react-native-pager-view"
import Animated from "react-native-reanimated"
import { SafeAreaView } from "react-native-safe-area-context"
import { cssInterop } from "nativewind"
import { usePagerView } from "../hooks/usePagerView"
import Button from "./Button"
import AuroraTriangleGradient from "../icons/AuroraTriangleGradient"
import Container from "./Container"
import { CarouselPagination } from "./CarouselPagination"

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

export const Carousel: FC<CarouselProps> = ({
  items,
  continueButtonText = "Continue",
  onContinueButtonPress,
  showAuroraLogo,
}: CarouselProps) => {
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

  return (
    <View className="bg-slate-800 flex-grow">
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
                <View className="bg-slate-950 rounded-full aspect-square w-[200%] bottom-0 absolute overflow-hidden items-center">
                  <View className="absolute -bottom-24 w-[263px] h-[424px] border-[10px] border-white/15 rounded-[26px]">
                    <Image className="w-full h-full" source={item.imageSrc} />
                  </View>
                </View>
              ) : (
                <View className="w-64 h-64 rounded-full bg-black/20" />
              )}
            </View>

            <View className="flex-shrink-0">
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
      <SafeAreaView edges={["bottom", "left", "right"]} className="pb-4">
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
