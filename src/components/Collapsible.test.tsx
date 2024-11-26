import { render, screen } from "@testing-library/react-native"
import type { ReactTestInstance } from "react-test-renderer"
import { Text } from "react-native"
import { Collapsible } from "./Collapsible"
import { createWrapper } from "../../test-utils/create-wrapper"

const testID = "my-collapser"

describe("Collapsible", () => {
  it("collapses and uncollapses", () => {
    const onAnimationComplete = jest.fn()
    const { rerender } = render(
      <Collapsible
        testID={testID}
        collapsed
        onAnimationComplete={onAnimationComplete}
      >
        <Text>Hello there</Text>
      </Collapsible>,
      { wrapper: createWrapper() }
    )

    const collapsible = screen.getByTestId(testID)

    // eslint-disable-next-line testing-library/no-node-access
    const childrenWrapper = collapsible.children[0] as ReactTestInstance

    expect(onAnimationComplete).toHaveBeenCalledWith(true)

    childrenWrapper.props.onLayout({ nativeEvent: { layout: { height: 50 } } })

    rerender(
      <Collapsible
        testID={testID}
        collapsed={false}
        onAnimationComplete={onAnimationComplete}
      >
        <Text>Hello there</Text>
      </Collapsible>
    )

    expect(onAnimationComplete).toHaveBeenCalledWith(false)
  })

  it("does not render children when collapsed and instructed not to", () => {
    render(
      <Collapsible testID={testID} collapsed renderChildrenCollapsed={false}>
        <Text>Hello there</Text>
      </Collapsible>,
      { wrapper: createWrapper() }
    )

    expect(screen.queryByText("Hello there")).toBeNull()
  })

  it("renders the children if collapsed but not instructed to not render them", () => {
    render(
      <Collapsible testID={testID} collapsed>
        <Text>Hello there</Text>
      </Collapsible>,
      { wrapper: createWrapper() }
    )

    expect(screen.getByText("Hello there")).not.toBeNull()
  })
})
