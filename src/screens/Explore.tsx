import { Keyboard, Pressable, ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useQuery } from "react-query"
import { useState } from "react"
import Container from "../components/Container"
import Apps from "../components/wallet/Apps"
import { useAuroraPassApi } from "../hooks/useAuroraPassApi"
import { logger } from "../logger"
import FeaturedApps from "../components/FeaturedApps"
// import AppCategories from "../components/AppCategories"
import AppsList from "../components/AppsList"
import SearchInput from "../components/SearchInput"
import ButtonNew from "../components/ButtonNew"

const Explore = () => {
  const { getApps } = useAuroraPassApi()
  const [searchValue, setSearchValue] = useState("")

  const { data } = useQuery("apps", async () => {
    try {
      return await getApps()
    } catch (error) {
      logger.error(error)
      return {}
    }
  })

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
          contentContainerClassName="gap-y-5 pb-5 flex-grow"
        >
          <Container className="relative pt-2 pb-2 bg-slate-50">
            <View className="flex-row items-center justify-between">
              <Text className="text-2xl leading-7 tracking-tighter text-slate-900 font-sans-bold">
                Explore apps
              </Text>
            </View>

            <SearchInput
              onChange={setSearchValue}
              value={searchValue}
              placeholder="Search apps"
              className="mt-3"
            />
          </Container>

          {searchValue ? (
            searchResults.length > 0 ? (
              <Container className="gap-y-2.5">
                <AppsList apps={searchResults} title="Search results" />
              </Container>
            ) : (
              <Container className="items-center justify-center flex-grow">
                <Text className="text-base leading-none text-center text-slate-900 font-sans-medium">
                  Nothing found
                </Text>
                <Text className="mt-2.5 text-center leading-5 text-sm text-slate-500">
                  Try searching something else
                </Text>
                <View className="mt-3">
                  <ButtonNew
                    type="outline"
                    size="sm"
                    className="max-w-32"
                    onPress={() => setSearchValue("")}
                  >
                    Clear search
                  </ButtonNew>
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
