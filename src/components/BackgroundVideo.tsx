import { type FC } from "react"
import { type ViewProps } from "react-native"
import { useVideoPlayer, type VideoSource, VideoView } from "expo-video"
import { cssInterop } from "nativewind"

cssInterop(VideoView, {
  className: {
    target: "style",
  },
})

type BackgroundVideoProps = Pick<ViewProps, "style"> & {
  source: VideoSource
  className?: string
}

/**
 * A silent, looping video intended to be rendered behind other content.
 */
export const BackgroundVideo: FC<BackgroundVideoProps> = ({
  source,
  ...props
}) => {
  const player = useVideoPlayer(source, (videoPlayer) => {
    videoPlayer.loop = true
    videoPlayer.muted = true
    // Avoid interrupting any audio the user already has playing.
    videoPlayer.audioMixingMode = "mixWithOthers"

    videoPlayer.play()
  })

  return (
    <VideoView
      player={player}
      contentFit="cover"
      nativeControls={false}
      pointerEvents="none"
      {...props}
    />
  )
}
