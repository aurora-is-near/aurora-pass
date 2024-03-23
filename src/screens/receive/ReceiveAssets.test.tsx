import { fireEvent, render, screen } from "@testing-library/react-native"
import { setStringAsync } from "expo-clipboard"
import ReceiveAssets from "./ReceiveAssets"
import { mockToken } from "../../../test-utils/mock-token"
import { createWrapper } from "../../../test-utils/create-wrapper"

jest.mock("expo-clipboard")
jest.mock("react-native-qrcode-svg", () => {
  const { View } = jest.requireActual("react-native")

  const QRCode = (props: any) => <View {...props} testID="qr-code" />

  return {
    __esModule: true,
    default: QRCode,
  }
})

describe("ReceiveAssets", () => {
  it("uses the expected value for the QR code", async () => {
    const walletAddress = "0x1234567890"

    render(<ReceiveAssets />, {
      wrapper: createWrapper({
        walletContext: { walletAddress },
      }),
    })

    const qrCode = screen.getByTestId("qr-code")

    expect(qrCode.props.value).toBe(`aurora:${walletAddress}`)
  })

  it("uses the expected value for the clipboard", async () => {
    const walletAddress = "0x1234567890"

    render(<ReceiveAssets />, {
      wrapper: createWrapper({
        walletContext: { walletAddress },
      }),
    })

    fireEvent.press(screen.getByText("Copy address"))

    expect(setStringAsync).toHaveBeenCalledTimes(1)
    expect(setStringAsync).toHaveBeenCalledWith(walletAddress)
  })
})
