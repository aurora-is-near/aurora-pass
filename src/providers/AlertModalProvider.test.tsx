import { fireEvent, render, screen } from "@testing-library/react-native"
import { createContextSpy } from "../../test-utils/create-context-spy"
import { AlertModalContext, AlertModalProvider } from "./AlertModalProvider"

describe("AlertModalProvider", () => {
  it("renders an alert modal", () => {
    const { ContextSpy, getContext } = createContextSpy(AlertModalContext)

    render(
      <AlertModalProvider>
        <ContextSpy />
      </AlertModalProvider>
    )

    getContext().showAlertModal({
      title: "Some error",
      message: "Some error message",
      buttons: [
        {
          text: "OK",
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ],
    })

    expect(screen.getByText("Some error")).toBeOnTheScreen()
    expect(screen.getByText("Some error message")).toBeOnTheScreen()

    expect(screen.getByText("OK")).toBeOnTheScreen()
  })

  it("renders an alert modal with buttons", () => {
    const { ContextSpy, getContext } = createContextSpy(AlertModalContext)
    const onOkPress = jest.fn()
    const onCancelPress = jest.fn()

    render(
      <AlertModalProvider>
        <ContextSpy />
      </AlertModalProvider>
    )

    getContext().showAlertModal({
      title: "Some error",
      message: "Some error message",
      buttons: [
        {
          text: "OK",
          onPress: onOkPress,
        },
        {
          text: "Cancel",
          style: "cancel",
          onPress: onCancelPress,
        },
      ],
    })

    fireEvent.press(screen.getByText("OK"))
    fireEvent.press(screen.getByText("Cancel"))

    expect(onOkPress).toHaveBeenCalled()
    expect(onCancelPress).toHaveBeenCalled()
  })

  it("renders an alert modal with an array of strings as the message", () => {
    const { ContextSpy, getContext } = createContextSpy(AlertModalContext)

    render(
      <AlertModalProvider>
        <ContextSpy />
      </AlertModalProvider>
    )

    getContext().showAlertModal({
      title: "Some error",
      message: ["Message one", "Message two"],
    })

    expect(screen.getByText("Some error")).toBeOnTheScreen()
    expect(screen.getByText("Message one")).toBeOnTheScreen()
    expect(screen.getByText("Message two")).toBeOnTheScreen()
  })
})
