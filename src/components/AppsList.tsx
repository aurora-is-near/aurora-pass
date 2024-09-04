import { Pressable, Text, View } from "react-native"
import clsx from "clsx"
import Icon from "./Icon"
import useOpenAppDetails from "../hooks/useOpenAppDetails"

const AppsList = ({ apps, title }: { apps: any[]; title: string }) => {
  const { openAppDetails } = useOpenAppDetails()

  if (!apps?.length) {
    return null
  }

  return (
    <View
      className="px-4 pt-1.5 pb-4 bg-white rounded-xl shadow-light"
      style={{
        elevation: 10,
      }}
    >
      <Text className="text-sm leading-none text-slate-500 font-sans-medium pt-2.5 pb-1.5">
        {title}
      </Text>

      <View>
        {apps.map((app, index) => {
          const isLast = index === apps.length - 1

          return (
            <Pressable
              key={app.id}
              onPress={() => openAppDetails(app)}
              className={clsx(
                "flex-row items-center gap-x-3",
                isLast ? "pt-2.5" : "border-b border-slate-100 py-2.5"
              )}
            >
              <Icon
                className="flex-shrink-0 w-12 h-12 rounded-xl"
                bgClassName="bg-slate-200"
                url={app.logo.url}
              />
              <View className="flex-1">
                <Text className="text-sm leading-none text-slate-900 font-sans-medium">
                  {app.name}
                </Text>
                <Text
                  className="mt-1.5 text-xs font-sans leading-4 text-slate-500"
                  numberOfLines={1}
                >
                  {app.description}
                </Text>
              </View>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export default AppsList
