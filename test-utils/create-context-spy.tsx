import { screen } from "@testing-library/react-native"
import React, { useContext } from "react"
import { View } from "react-native"
import { nanoid } from "nanoid"

const getContextSpy = (Context: React.Context<any>, testID: string) =>
  function () {
    const context = useContext(Context)

    return <View testID={testID} {...context} />
  }

export const createContextSpy = <T extends any>(Context: React.Context<T>) => {
  const testId = nanoid()
  const ContextSpy = getContextSpy(Context, testId)

  type IndexableContext = T & {
    [key: string]: any
  }

  return {
    ContextSpy,
    getContext: (): IndexableContext => {
      const view = screen.getByTestId(testId)

      const { ...context } = view.props

      delete context.testID
      // eslint-disable-next-line testing-library/no-node-access
      delete context.children

      return context as IndexableContext
    },
    hasContext: (): boolean => !!screen.queryByTestId(testId),
  }
}
