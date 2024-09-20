import { type FC, useRef } from "react"
import { Text, View } from "react-native"
import { Image } from "expo-image"
import PagerView from "react-native-pager-view"
import Animated from "react-native-reanimated"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { SafeAreaView } from "react-native-safe-area-context"
import { cssInterop } from "nativewind"
import { ResizeMode, Video } from "expo-av"
import { usePagerView } from "../hooks/usePagerView"
import Button from "./Button"
import { WELCOME_SHOWN } from "../utils/constants"
import AuroraTriangleGradient from "../icons/AuroraTriangleGradient"
import Container from "./Container"
import { navigate } from "../utils/RootNavigation"
import { CarouselPagination } from "./CarouselPagination"

interface CarouselProps {
  lastButtonText?: string
  items: {
    heading: string
    paragraph: string
    imageSrc: string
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
  lastButtonText = "Get started",
}: CarouselProps) => {
  const carouselRef = useRef<PagerView>(null)
  const { onPageScroll, onPageSelected, activePosition, activeIndex } =
    usePagerView()

  const isLastSlide = activeIndex === items.length - 1

  const goToNextSlide = async () => {
    if (isLastSlide) {
      await AsyncStorage.setItem(WELCOME_SHOWN, "true")
      navigate("Login")

      return
    }

    carouselRef.current?.setPage(activeIndex + 1)
  }

  return (
    <View className="flex-grow bg-slate-800">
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
            <View className="relative items-center flex-1 bg-slate-950 rounded-b-full -left-1/2 w-[200%] overflow-hidden">
              <Video
                className="absolute top-0 bottom-0 left-[24%] right-[24%]"
                source={require("../../assets/video-blur.mp4")}
                useNativeControls={false}
                resizeMode={ResizeMode.COVER}
                isLooping
                shouldPlay
              />
              <View className="z-10 absolute -bottom-24 w-[263px] h-[424px] border-[10px] border-white/15 rounded-[26px]">
                <Image className="w-full h-full" source={item.imageSrc} />
              </View>
            </View>

            <View className="flex-shrink-0">
              <Container className="items-center justify-between flex-grow">
                <View className="items-center justify-center flex-shrink-0 w-20 h-20 -mt-10 rounded-full bg-slate-700">
                  <AuroraTriangleGradient height={40} width={40} />
                </View>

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
            {isLastSlide ? lastButtonText : "Next"}
          </Button>
        </Container>
      </SafeAreaView>
    </View>
  )
}
