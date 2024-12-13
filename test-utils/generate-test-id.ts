export const generateTestId = (
  prefix: string | undefined,
  suffix: string | number
): string | undefined => {
  if (prefix === "" || !prefix) {
    return undefined
  }

  return `${prefix}-${suffix}`
}
