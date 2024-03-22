import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native"
import { getStringAsync } from "expo-clipboard"
import ReadAddress from "./ReadAddress"
import { mockNavigation } from "../../../test-utils/mock-navigation"
import { mockToken } from "../../../test-utils/mock-token"
import { createWrapper } from "../../../test-utils/create-wrapper"

jest.mock("expo-clipboard")
jest.mock("expo-barcode-scanner", () => {
  const { View } = jest.requireActual("react-native")

  const BarCodeScanner = (props: any) => (
    <View {...props} testID="bar-code-scanner" />
  )

  BarCodeScanner.requestPermissionsAsync = jest.fn(() => ({
    status: "granted",
  }))

  return {
    BarCodeScanner,
  }
})

const VALID_CHAINS = ["1313161554", "1313161555", "1313161556", "1313161560"]

describe("ReadAddress", () => {
  describe("QR code reader", () => {
    it.each(VALID_CHAINS)(
      "correctly parses a request using chain %s",
      async (chainId) => {
        const showAlertModal = jest.fn()
        const toAddress = "0xAE2De4e0909EcDdb81C8897DE0A0FF446d9745fc"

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
        const { onBarCodeScanned } = barCodeReader.props

        onBarCodeScanned({
          data: `ethereum:${toAddress}@${chainId}`,
        })

        await waitFor(() => {
          expect(mockNavigation.navigate).toHaveBeenCalledTimes(1)
        })

        expect(mockNavigation.navigate).toHaveBeenCalledWith("SendModal", {
          screen: "SendToken",
          params: { token: mockToken, toAddress },
        })

        expect(showAlertModal).not.toHaveBeenCalled()
      }
    )

    it.each(["1313161554", "1313161555", "1313161556", "1313161560"])(
      "correctly parses a request using the transfer function and chain %s",
      async (chainId) => {
        const showAlertModal = jest.fn()
        const toAddress = "0xAE2De4e0909EcDdb81C8897DE0A0FF446d9745fc"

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
        const { onBarCodeScanned } = barCodeReader.props

        onBarCodeScanned({
          data: `ethereum:0xAaAAAA20D9E0e2461697782ef11675f668207961@${chainId}/transfer?address=${toAddress}`,
        })

        await waitFor(() => {
          expect(mockNavigation.navigate).toHaveBeenCalledTimes(1)
        })

        expect(mockNavigation.navigate).toHaveBeenCalledWith("SendModal", {
          screen: "SendToken",
          params: { token: mockToken, toAddress },
        })

        expect(showAlertModal).not.toHaveBeenCalled()
      }
    )

    it.each`
      data                                                       | errorMessage
      ${"invalid"}                                               | ${"The ethereum protocol is missing."}
      ${"0xc0ffee254729296a45a3885639AC7E10F9d54979"}            | ${"The ethereum protocol is missing."}
      ${"ethereum:invalid@1313161554"}                           | ${"That is not a valid Ethereum address."}
      ${"ethereum:0xc0ffee254729296a45a3885639AC7E10F9d54979"}   | ${"No chain ID was provided and the default of Ethereum Mainnet is not supported."}
      ${"ethereum:0xc0ffee254729296a45a3885639AC7E10F9d54979@1"} | ${"The provided chain ID 1 is not supported."}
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
        const { onBarCodeScanned } = barCodeReader.props

        onBarCodeScanned({ data })

        await waitFor(() => {
          expect(showAlertModal).toHaveBeenCalled()
        })

        expect(showAlertModal).toHaveBeenCalledWith(
          "Invalid QR code",
          errorMessage,
          [{ onPress: expect.any(Function), text: "OK" }]
        )

        showAlertModal.mock.calls[0][2][0].onPress()

        await waitFor(() => {
          expect(mockNavigation.navigate).toHaveBeenCalledTimes(1)
        })

        expect(mockNavigation.navigate).toHaveBeenCalledWith("SendModal", {
          screen: "SendToken",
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
        screen: "SendToken",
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

      expect(showAlertModal).toHaveBeenCalledWith(
        "Invalid address",
        "That is not a valid Ethereum address.",
        [{ onPress: expect.any(Function), text: "OK" }]
      )

      showAlertModal.mock.calls[0][2][0].onPress()

      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledTimes(1)
      })

      expect(mockNavigation.navigate).toHaveBeenCalledWith("SendModal", {
        screen: "SendToken",
        params: { token: mockToken },
      })
    })
  })
})
