const getIconSize = (url: string) => {
  const size = url.split("/").pop()?.split("x")[0]

  return size ? parseInt(size, 10) : 0
}

const getSortedIconsBySize = (icons: string[]) =>
  icons.sort((a, b) => getIconSize(b) - getIconSize(a))

const getBestIcon = (icons: string[]) => {
  const pngs = icons.filter((icon) => icon.endsWith(".png"))

  // If an apple-touch-icon is available, use that, as that should always be
  // 180x180. Otherwise try to establish the largest icon available from the
  // dimensions appended to the filename.
  const appleTouchIcon = pngs.find((icon) =>
    icon.endsWith("apple-touch-icon.png")
  )

  return appleTouchIcon ?? getSortedIconsBySize(pngs)[0]
}

export const getDappIcon = (
  metadata: {
    icons?: string[]
  } = {}
): string | undefined => {
  const icons = metadata.icons ?? []

  return getBestIcon(icons)
}
