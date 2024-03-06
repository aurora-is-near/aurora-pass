import { renderHook, waitFor } from "@testing-library/react-native"
import { useRemainingTransactions } from "./useRemainingTransactions"
import { createWrapper } from "../../test-utils/create-wrapper"
import { mockSupabaseClient } from "../../test-utils/mock-supabase-client"

jest.useFakeTimers().setSystemTime(new Date("2024-03-06T12:00:00.000Z"))

describe("useRemainingTransactions", () => {
  it.each`
    freeTransactionsLastReset           | expectedResult
    ${"2024-01-01T12:00:00.000Z"}       | ${new Date("2024-02-01T12:00:00.000Z")}
    ${"2024-01-30T12:00:00.000Z"}       | ${new Date("2024-02-29T12:00:00.000Z")}
    ${"2024-02-29T12:00:00.000Z"}       | ${new Date("2024-03-29T12:00:00.000Z")}
    ${"2024-12-31T12:00:00.000Z"}       | ${new Date("2025-01-31T12:00:00.000Z")}
    ${"2024-02-03T18:19:45.434414546Z"} | ${new Date("2024-03-03T18:19:45.434414546Z")}
    ${"2100-12-15T12:00:00.000Z"}       | ${new Date("2101-01-15T12:00:00.000Z")}
    ${"2024-02-29T12:00:00.000+02:00"}  | ${new Date("2024-03-29T10:00:00.000Z")}
  `(
    "sets the next reset date to $expectedResult for a last reset date of $freeTransactionsLastReset",
    async ({ freeTransactionsLastReset, expectedResult }) => {
      mockSupabaseClient.functions.invoke.mockResolvedValue({
        data: {
          freeTransactions: 10,
          freeTransactionsLastReset,
          freeTransactionsLastTouch: "2024-01-01T12:00:00.000Z",
          prepaidTransactions: 0,
        },
      })

      const { result } = renderHook(() => useRemainingTransactions(), {
        wrapper: createWrapper(),
      })

      await waitFor(() => expect(result.current.isLoading).toBe(false))

      expect(result.current.nextResetDate).toEqual(expectedResult)
    }
  )

  it("resets the free transactions if last touched before the next reset date", async () => {
    mockSupabaseClient.functions.invoke.mockResolvedValue({
      data: {
        freeTransactions: 10,
        freeTransactionsLastReset: "2024-01-01T12:00:00.000Z",
        freeTransactionsLastTouch: "2024-01-02T12:00:00.000Z",
        prepaidTransactions: 0,
      },
    })

    const { result } = renderHook(() => useRemainingTransactions(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.freeTransactions).toBe(50)
  })

  it("does not reset the free transactions if last touched after the next reset date", async () => {
    mockSupabaseClient.functions.invoke.mockResolvedValue({
      data: {
        freeTransactions: 10,
        freeTransactionsLastReset: "2024-01-01T12:00:00.000Z",
        freeTransactionsLastTouch: "2024-02-02T12:00:00.000Z",
        prepaidTransactions: 0,
      },
    })

    const { result } = renderHook(() => useRemainingTransactions(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.freeTransactions).toBe(10)
  })

  it("passes through the prepaid transactions", async () => {
    mockSupabaseClient.functions.invoke.mockResolvedValue({
      data: {
        freeTransactions: 10,
        freeTransactionsLastReset: "2024-01-01T12:00:00.000Z",
        freeTransactionsLastTouch: "2024-01-02T12:00:00.000Z",
        prepaidTransactions: 5,
      },
    })

    const { result } = renderHook(() => useRemainingTransactions(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.prepaidTransactions).toBe(5)
  })
})
