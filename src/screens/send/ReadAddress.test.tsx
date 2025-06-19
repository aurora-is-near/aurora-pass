import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native"
import { getStringAsync } from "expo-clipboard"
import mockSafeAreaContext from "react-native-safe-area-context/jest/mock"
import ReadAddress from "./ReadAddress"
import { mockNavigation } from "../../../test-utils/mock-navigation"
import { mockToken } from "../../../test-utils/mock-token"
import { createWrapper } from "../../../test-utils/create-wrapper"

jest.mock("react-native-safe-area-context", () => mockSafeAreaContext)
jest.mock("expo-clipboard")
jest.mock("expo-camera", () => {
  const { View } = jest.requireActual("react-native")

  const CameraView = (props: any) => (
    <View {...props} testID="bar-code-scanner" />
  )

  const useCameraPermissions = jest.fn(() => [{ status: "granted" }, jest.fn()])

  return {
    CameraView,
    useCameraPermissions,
  }
})

const TO_ADDRESS = "0xAE2De4e0909EcDdb81C8897DE0A0FF446d9745fc"

describe("ReadAddress", () => {
  describe("QR code reader", () => {
    it.each([
      `ethereum:${TO_ADDRESS}@1313161554`,
      `ethereum:${TO_ADDRESS}@1313161555`,
      `ethereum:${TO_ADDRESS}@1313161556`,
      `ethereum:${TO_ADDRESS}@1313161565`,
      `ethereum:0xAaAAAA20D9E0e2461697782ef11675f668207961@1313161554/transfer?address=${TO_ADDRESS}`,
      `aurora:${TO_ADDRESS}`,
      `aurora:${TO_ADDRESS}@1313161554`,
      `aurora:0xAaAAAA20D9E0e2461697782ef11675f668207961@1313161554/transfer?address=${TO_ADDRESS}`,
    ])('parse an invalid address of "%s"', async (data) => {
      const showAlertModal = jest.fn()

      render(
        <ReadAddress
          navigation={mockNavigation}
          route={{
            key: "key",
            name: "ReadAddress",
            params: { token: mockToken },
          }}
        />,
        {
          wrapper: createWrapper({
            alertModalContext: { showAlertModal },
          }),
        }
      )

      const barCodeReader = await screen.findByTestId("bar-code-scanner")
      const { onBarcodeScanned } = barCodeReader.props

      onBarcodeScanned({ data })

      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledTimes(1)
      })

      expect(mockNavigation.navigate).toHaveBeenCalledWith("SendModal", {
        screen: "SendDetails",
        params: { token: mockToken, toAddress: TO_ADDRESS },
      })

      expect(showAlertModal).not.toHaveBeenCalled()
    })

    it.each`
      data                                                                            | errorMessage
      ${"invalid"}                                                                    | ${["No protocol was specified."]}
      ${"0xc0ffee254729296a45a3885639AC7E10F9d54979"}                                 | ${["No protocol was specified."]}
      ${"unknown:0xc0ffee254729296a45a3885639AC7E10F9d54979"}                         | ${["That is not a known protocol."]}
      ${"ethereum:invalid@1313161554"}                                                | ${["That is not a valid Ethereum address.", "You can only send assets to Ethereum addresses on the Aurora networks and the NEAR Protocol."]}
      ${"ethereum:0xc0ffee254729296a45a3885639AC7E10F9d54979"}                        | ${["No chain ID was provided and the default of Ethereum Mainnet is not supported.", "You can only send assets on the Aurora networks and the NEAR Protocol."]}
      ${"ethereum:0xc0ffee254729296a45a3885639AC7E10F9d54979@1"}                      | ${["The provided chain ID 1 is not supported.", "You can only send assets on the Aurora networks and the NEAR Protocol."]}
      ${"ethereum:0xAaAAAA20D9E0e2461697782ef11675f668207961/transfer?address=0x123"} | ${["No chain ID was provided and the default of Ethereum Mainnet is not supported.", "You can only send assets on the Aurora networks and the NEAR Protocol."]}
    `(
      'does not parse an invalid address of "$data"',
      async ({ data, errorMessage }) => {
        const showAlertModal = jest.fn()

        render(
          <ReadAddress
            navigation={mockNavigation}
            route={{
              key: "key",
              name: "ReadAddress",
              params: { token: mockToken },
            }}
          />,
          {
            wrapper: createWrapper({
              alertModalContext: { showAlertModal },
            }),
          }
        )

        const barCodeReader = await screen.findByTestId("bar-code-scanner")
        const { onBarcodeScanned } = barCodeReader.props

        onBarcodeScanned({ data })

        await waitFor(() => {
          expect(showAlertModal).toHaveBeenCalled()
        })

        expect(showAlertModal).toHaveBeenCalledWith({
          title: "Invalid QR code",
          message: errorMessage,
          buttons: [{ text: "OK", onPress: expect.any(Function) }],
        })

        showAlertModal.mock.calls[0][0].buttons[0].onPress()

        await waitFor(() => {
          expect(mockNavigation.navigate).toHaveBeenCalledTimes(1)
        })

        expect(mockNavigation.navigate).toHaveBeenCalledWith("SendModal", {
          screen: "SendDetails",
          params: { token: mockToken },
        })
      }
    )
  })

  describe("paste button", () => {
    it("correctly parses a valid address", async () => {
      const showAlertModal = jest.fn()
      const toAddress = "0xc0ffee254729296a45a3885639AC7E10F9d54979"

      ;(getStringAsync as jest.Mock).mockResolvedValue(toAddress)

      render(
        <ReadAddress
          navigation={mockNavigation}
          route={{
            key: "key",
            name: "ReadAddress",
            params: { token: mockToken },
          }}
        />,
        {
          wrapper: createWrapper({
            alertModalContext: { showAlertModal },
          }),
        }
      )

      const pasteButton = await screen.findByTestId("paste-button")

      fireEvent.press(pasteButton)

      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledTimes(1)
      })

      expect(mockNavigation.navigate).toHaveBeenCalledWith("SendModal", {
        screen: "SendDetails",
        params: { token: mockToken, toAddress },
      })

      expect(showAlertModal).not.toHaveBeenCalled()
    })

    it("does not parses an invalid address", async () => {
      const showAlertModal = jest.fn()
      const toAddress = "invalid"

      ;(getStringAsync as jest.Mock).mockResolvedValue(toAddress)

      render(
        <ReadAddress
          navigation={mockNavigation}
          route={{
            key: "key",
            name: "ReadAddress",
            params: { token: mockToken },
          }}
        />,
        {
          wrapper: createWrapper({
            alertModalContext: { showAlertModal },
          }),
        }
      )

      const pasteButton = await screen.findByTestId("paste-button")

      fireEvent.press(pasteButton)

      await waitFor(() => {
        expect(showAlertModal).toHaveBeenCalled()
      })

      expect(showAlertModal).toHaveBeenCalledWith({
        title: "Invalid address",
        message: "That is not a valid Ethereum address.",
        buttons: [{ text: "OK", onPress: expect.any(Function) }],
      })

      showAlertModal.mock.calls[0][0].buttons[0].onPress()

      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledTimes(1)
      })

      expect(mockNavigation.navigate).toHaveBeenCalledWith("SendModal", {
        screen: "SendDetails",
        params: { token: mockToken },
      })
    })
  })
})
