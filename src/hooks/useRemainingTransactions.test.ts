import { renderHook, waitFor } from "@testing-library/react-native"
import { useRemainingTransactions } from "./useRemainingTransactions"
import { createWrapper } from "../../test-utils/create-wrapper"
import { mockSupabaseClient } from "../../test-utils/mock-supabase-client"

jest.useFakeTimers()

describe("useRemainingTransactions", () => {
  beforeEach(() => {
    jest.setSystemTime(new Date("2024-01-01T13:00:00.000Z"))
  })

  it.each`
    freeTransactionsLastReset          | now                           | expectedResult
    ${"2024-01-01T12:00:00.000Z"}      | ${"2024-01-10T12:00:00.000Z"} | ${"2024-02-01T12:00:00.000Z"}
    ${"2024-01-30T12:00:00.000Z"}      | ${"2024-01-01T12:00:00.000Z"} | ${"2024-01-30T12:00:00.000Z"}
    ${"2024-01-30T12:00:00.000Z"}      | ${"2024-01-30T13:00:00.000Z"} | ${"2024-02-29T12:00:00.000Z"}
    ${"2024-12-31T12:00:00.000Z"}      | ${"2024-12-31T13:00:00.000Z"} | ${"2025-01-31T12:00:00.000Z"}
    ${"2024-02-03T18:19:45.000Z"}      | ${"2024-03-06T13:00:00.000Z"} | ${"2024-04-03T18:19:45.000Z"}
    ${"2100-12-15T12:00:00.000Z"}      | ${"2100-12-20T12:00:00.000Z"} | ${"2101-01-15T12:00:00.000Z"}
    ${"2024-02-29T12:00:00.000+02:00"} | ${"2024-03-01T12:00:00.000Z"} | ${"2024-04-29T10:00:00.000Z"}
    ${"2022-01-01T12:00:00.000Z"}      | ${"2024-01-10T12:00:00.000Z"} | ${"2024-02-01T12:00:00.000Z"}
  `(
    "sets the next reset date to $expectedResult when the last reset date is $freeTransactionsLastReset and the current date is $now",
    async ({ freeTransactionsLastReset, now, expectedResult }) => {
      jest.setSystemTime(new Date(now))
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

      expect(result.current.nextResetDate).toEqual(new Date(expectedResult))
    }
  )

  it("resets the free transactions if last touched before the next reset date", async () => {
    jest.setSystemTime(new Date("2024-01-01T13:00:00.000Z"))

    mockSupabaseClient.functions.invoke.mockResolvedValue({
      data: {
        freeTransactions: 10,
        freeTransactionsLastReset: "2024-01-01T12:00:00.000Z",
        freeTransactionsLastTouch: "2023-01-10T12:00:00.000Z",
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
