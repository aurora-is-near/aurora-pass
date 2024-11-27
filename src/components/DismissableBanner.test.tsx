import { Text } from "react-native"
import { fireEvent, render, screen } from "@testing-library/react-native"
import { DismissibleBanner } from "./DismissableBanner"
import { mergeStyles } from "../../test-utils/merge-styles"
import { createWrapper } from "../../test-utils/create-wrapper"

describe("DismissibleBanner", () => {
  it("renders the banner and dismisses when the close icon is pressed", () => {
    const testID = "dismissible-banner"

    render(
      <DismissibleBanner title="A title" testID={testID}>
        <Text>Hello, World!</Text>
      </DismissibleBanner>,
      {
        wrapper: createWrapper(),
      }
    )

    expect(mergeStyles(screen.getByTestId(testID).props.style).opacity).toBe(1)

    fireEvent.press(screen.getByLabelText("Dismiss banner"))

    expect(mergeStyles(screen.getByTestId(testID).props.style).opacity).toBe(0)
  })
})
