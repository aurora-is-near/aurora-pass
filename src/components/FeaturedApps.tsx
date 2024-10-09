import { Pressable, ScrollView, Text, View } from "react-native"
import { Image } from "expo-image"
import { cssInterop } from "nativewind"
import clsx from "clsx"
import useOpenAppDetails from "../hooks/useOpenAppDetails"

cssInterop(Image, {
  className: {
    target: "style",
  },
})

const FeaturedApps = ({ apps }: { apps: any[] | undefined }) => {
  const { openAppDetails } = useOpenAppDetails()

  if (apps && !apps.length) {
    return null
  }

  return (
    <ScrollView
      alwaysBounceVertical={false}
      alwaysBounceHorizontal={false}
      showsHorizontalScrollIndicator={false}
      horizontal
      contentContainerClassName="flex-row gap-x-2.5 px-4 flex-grow"
    >
      {apps
        ? apps.map((app) => (
            <Pressable
              key={app.slug}
              className={clsx(
                "relative bg-slate-200 rounded-xl overflow-hidden aspect-[6/5] mx-auto",
                apps.length > 1 ? "w-[88vw] sm:w-[60vw]" : "w-full sm:max-w-md"
              )}
              onPress={() => openAppDetails(app)}
            >
              <Image
                className="absolute inset-0 w-full h-full"
                source={app.featuredImage?.responsiveImage?.src}
                contentFit="cover"
              />
              <View className="absolute inset-x-0 bottom-0 flex-row items-center p-3 bg-black/70 gap-x-3">
                <Image
                  className="flex-shrink-0 w-12 h-12 bg-black rounded-xl"
                  source={app.logo?.url}
                  contentFit="contain"
                />
                <View className="flex-1">
                  <Text className="text-base leading-4 text-white font-sans-medium">
                    {app.name}
                  </Text>
                  {app.description ? (
                    <Text
                      className="mt-1 font-sans text-xs leading-4 text-white/80"
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {app.description}
                    </Text>
                  ) : null}
                </View>
              </View>
            </Pressable>
          ))
        : [1, 2].map((i) => (
            <View
              key={i}
              className="bg-slate-200 rounded-xl overflow-hidden relative w-[88vw] sm:w-[60vw] aspect-[16/13]"
            >
              <View className="absolute inset-x-0 bottom-0 flex-row items-center p-3 bg-slate-300 gap-x-3">
                <View className="flex-shrink-0 w-12 h-12 bg-slate-400 rounded-xl" />
                <View className="flex-1">
                  <View className="w-1/2 h-4 rounded-md bg-slate-400" />
                  <View className="w-2/3 h-2 mt-3 rounded-md bg-slate-400" />
                </View>
              </View>
            </View>
          ))}
    </ScrollView>
  )
}

export default FeaturedApps
