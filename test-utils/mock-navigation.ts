import {
  createNavigationContainerRef,
  useNavigation,
} from "@react-navigation/native"

export const mockNavigation = (useNavigation as jest.Mock)()
export const mockNavigationRef = (createNavigationContainerRef as jest.Mock)()
