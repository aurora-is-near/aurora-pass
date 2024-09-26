import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import TabBar from "../components/TabBar"
import Wallet from "../screens/Wallet"
import AuroraTriangle from "../icons/AuroraTriangle"
import Portfolio from "../screens/Portfolio"
import WalletIcon from "../icons/WalletIcon"
import History from "../screens/History"
import ClockIcon from "../icons/ClockIcon"
import Explore from "../screens/Explore"
import SquaresIcon from "../icons/SquaresIcon"
import { HomeTabsParamList } from "../types/navigation"

const Tab = createBottomTabNavigator<HomeTabsParamList>()

const Placeholder = () => null

export const HomeTabs = () => (
  <Tab.Navigator
    initialRouteName="Wallet"
    tabBar={(props) => <TabBar {...props} />}
    screenOptions={{ headerShown: false }}
  >
    <Tab.Screen
      name="Wallet"
      component={Wallet}
      options={{
        tabBarLabel: "Home",
        tabBarIcon: (props) => (
          <AuroraTriangle
            height={props.size}
            width={props.size}
            color={props.color}
          />
        ),
      }}
    />
    <Tab.Screen
      name="Portfolio"
      component={Portfolio}
      options={{
        tabBarIcon: (props) => (
          <WalletIcon
            height={props.size}
            width={props.size}
            color={props.color}
          />
        ),
      }}
    />
    <Tab.Screen name="WalletConnect" component={Placeholder} />
    <Tab.Screen
      name="History"
      component={History}
      options={{
        tabBarIcon: (props) => (
          <ClockIcon
            height={props.size}
            width={props.size}
            color={props.color}
          />
        ),
      }}
    />
    <Tab.Screen
      name="Explore"
      component={Explore}
      options={{
        tabBarIcon: (props) => (
          <SquaresIcon
            height={props.size}
            width={props.size}
            color={props.color}
          />
        ),
      }}
    />
  </Tab.Navigator>
)
