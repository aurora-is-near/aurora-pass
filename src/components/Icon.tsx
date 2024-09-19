import { useEffect, useState } from "react"
import { Image, View } from "react-native"
import { SvgUri } from "react-native-svg"
import clsx from "clsx"

const Icon = ({
  url,
  className,
  bgClassName = "bg-white",
  iconSize,
}: {
  url?: string
  className?: string
  bgClassName?: string
  iconSize?: number
}) => {
  const [isSvg, setIsSvg] = useState(false)

  useEffect(() => {
    if (!url) {
      return
    }

    ;(async () => {
      const r = await fetch(url, { method: "HEAD" })
      const contentType = r.headers.get("content-type")

      setIsSvg(contentType === "image/svg+xml")
    })()
  }, [url])

  return (
    <View
      className={clsx(
        "justify-center items-center overflow-hidden",
        bgClassName,
        className
      )}
    >
      {url ? (
        isSvg ? (
          <SvgUri width={iconSize} height={iconSize} uri={url} />
        ) : (
          <Image
            source={{ uri: url }}
            className="w-full h-full"
            style={{
              resizeMode: "contain",
            }}
          />
        )
      ) : null}
    </View>
  )
}

export default Icon
