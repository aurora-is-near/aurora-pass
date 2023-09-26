import { parse as parseHtml } from "node-html-parser"

const getIconSize = (url: string) => {
  const size = url.split("/").pop()?.split("x")[0]

  return size ? parseInt(size, 10) : 0
}

const getSortedIconsBySize = (icons: string[]) =>
  icons.sort((a, b) => getIconSize(b) - getIconSize(a))

const getBestIcon = (icons: string[]) => {
  const pngs = icons.filter((icon) => icon.endsWith(".png"))

  const appleTouchIcon = pngs.find((icon) =>
    icon.endsWith("apple-touch-icon.png")
  )

  // If an apple-touch-icon is available, use that, as that should always be
  // 180x180. Otherwise try to establish the largest icon available from the
  // dimensions appended to the filename. As a final resort, just use the first
  // icon in the list.
  return appleTouchIcon ?? getSortedIconsBySize(pngs)[0] ?? icons[0]
}

export const getDappIcon = (
  metadata: {
    icons?: string[]
  } = {}
): string | undefined => {
  const icons = metadata.icons ?? []

  return getBestIcon(icons)
}

export const getDappIconFromWebpage = async (url: string) => {
  const res = await fetch(url)
  const html = await res.text()
  const root = parseHtml(html)
  const links = root.querySelectorAll("link")

  const iconUrls = links.reduce<string[]>((acc, link) => {
    const rel = link.getAttribute("rel")
    const href = link.getAttribute("href")

    if (!rel || !href) {
      return acc
    }

    if (!["icon", "apple-touch-icon"].includes(rel)) {
      return acc
    }

    return [...acc, new URL(href, url).href]
  }, [])

  return getBestIcon(iconUrls)
}
