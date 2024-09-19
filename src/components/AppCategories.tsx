import { Pressable, Text, View } from "react-native"

const AppCategories = ({ categories }: { categories: any[] | undefined }) => {
  if (!categories || Object.keys(categories).length === 0) {
    return null
  }

  return (
    <View className="p-4 bg-white border rounded-xl border-slate-100">
      <Text className="text-sm leading-none font-sans-medium text-slate-500">
        Categories
      </Text>
      <View className="flex-row flex-wrap justify-between mt-3 gap-y-2.5 gap-x-2.5">
        {Object.keys(categories).map((key) => (
          <Pressable
            key={key}
            className="flex-row justify-between bg-slate-100 p-3 rounded-[10px] items-end gap-x-3"
            style={{
              flexGrow: 1,
              flexShrink: 1,
              flexBasis: "45%",
            }}
          >
            <Text className="text-sm leading-none font-sans-medium text-slate-900">
              {key}
            </Text>
            <View className="flex-shrink-0 w-12 h-12 rounded-full bg-slate-200" />
          </Pressable>
        ))}
      </View>
    </View>
  )
}

export default AppCategories
