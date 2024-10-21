import formatMoney from "./formatMoney"

describe("formatMoney", () => {
  it("handles NaN values", () => {
    expect(formatMoney(NaN)).toBe("NaN")
  })

  it("handles small numbers", () => {
    expect(formatMoney(0.00000000000000000001)).toBe("0.00000000000000000001")
  })

  it("handles very small numbers", () => {
    expect(formatMoney(0.0000000000000000000000000000001)).toBe("0")
  })

  it("handles large numbers", () => {
    expect(formatMoney(1000000000)).toBe("1,000,000,000")
  })

  it("handles very large numbers", () => {
    expect(formatMoney(1000000000000000000000000000000)).toBe(
      "1,000,000,000,000,000,000,000,000,000,000"
    )
  })

  it("handles negative numbers", () => {
    expect(formatMoney(-100)).toBe("-100")
  })

  it("handles zero", () => {
    expect(formatMoney(0)).toBe("0.00")
  })
})
