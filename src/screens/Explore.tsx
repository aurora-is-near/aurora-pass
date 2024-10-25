import { Keyboard, Pressable, ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import Container from "../components/Container"
import Apps from "../components/wallet/Apps"
import FeaturedApps from "../components/FeaturedApps"
// import AppCategories from "../components/AppCategories"
import AppsList from "../components/AppsList"
import SearchInput from "../components/SearchInput"
import Button from "../components/Button"
import WarningTriangle from "../icons/WarningTriangle"
import useTheme from "../hooks/useTheme"
import { useApps } from "../hooks/useApps"

const Explore = () => {
  const { colors } = useTheme()
  const { data, isError } = useApps()
  const [searchValue, setSearchValue] = useState("")

  const { apps } = data || {}

  const featuredApps = apps?.filter(
    (app: any) => app.featured && app.featuredImage
  )

  const searchResults =
    apps?.filter((app: any) =>
      app.name.toLowerCase().includes(searchValue.toLowerCase())
    ) || []

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="flex-1 bg-slate-50"
    >
      <Pressable
        onPress={Keyboard.dismiss}
        accessible={false}
        className="flex-grow"
      >
        <ScrollView
          alwaysBounceVertical={false}
          contentContainerClassName="gap-y-5 pb-5"
        >
          <Container className="relative pt-2 pb-2 bg-slate-50">
            <View className="flex-row items-center justify-between">
              <Text className="text-2xl leading-7 tracking-tighter text-slate-900 font-sans-bold">
                Explore apps
              </Text>
            </View>

            {!isError && (
              <SearchInput
                onChange={setSearchValue}
                value={searchValue}
                placeholder="Search apps"
                className="mt-3"
              />
            )}
          </Container>

          {isError ? (
            <Container className="items-center justify-center flex-grow gap-y-2.5">
              <View className="items-center justify-center w-10 h-10 rounded-full bg-rose-200">
                <WarningTriangle
                  color={colors.rose[600]}
                  height={20}
                  width={20}
                />
              </View>
              <Text className="text-base leading-none text-center text-slate-900 font-sans-medium">
                Failed to get apps.
              </Text>
            </Container>
          ) : searchValue ? (
            searchResults.length > 0 ? (
              <Container className="gap-y-2.5">
                <AppsList apps={searchResults} title="Search results" />
              </Container>
            ) : (
              <Container className="items-center justify-center flex-grow">
                <Text className="text-base leading-none text-center text-slate-900 font-sans-medium">
                  Nothing found
                </Text>
                <Text className="mt-2.5 text-center leading-5 text-sm text-slate-500 font-sans">
                  Try searching something else
                </Text>
                <View className="mt-3">
                  <Button
                    type="outline"
                    size="sm"
                    className="max-w-32"
                    onPress={() => setSearchValue("")}
                  >
                    Clear search
                  </Button>
                </View>
              </Container>
            )
          ) : (
            <>
              <FeaturedApps apps={featuredApps} />

              <Container className="gap-y-2.5">
                <Apps hideExploreApps />
                {/* <AppCategories categories={categories} /> */}
                <AppsList apps={apps} title="All apps" />
              </Container>
            </>
          )}
        </ScrollView>
      </Pressable>
    </SafeAreaView>
  )
}

export default Explore
