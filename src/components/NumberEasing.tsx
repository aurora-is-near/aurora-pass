import { useEffect, useRef, useState } from "react"
import { Text } from "react-native"

type Props = {
  value: number
  speed?: number
}

const quarticInOut = (t: number) =>
  t < 0.5 ? +8.0 * t ** 4.0 : -8.0 * (t - 1.0) ** 4.0 + 1.0

function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback)

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    function tick() {
      savedCallback.current()
    }
    if (delay !== null) {
      const id = setInterval(tick, delay)
      return () => clearInterval(id)
    }
  }, [delay])
}

const NumberEasing = ({ value, speed = 750 }: Props) => {
  const [renderValue, renderValueSet] = useState(value)
  const [lastTarget, lastTargetSet] = useState(value)

  const [lastUpdateTime, lastUpdateTimeSet] = useState(new Date().getTime())

  useEffect(() => {
    lastUpdateTimeSet(new Date().getTime() - 16)
    lastTargetSet(renderValue)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  useInterval(() => {
    const currentTime = new Date().getTime()
    const absoluteProgress = (currentTime - lastUpdateTime) / speed

    if (absoluteProgress >= 1) {
      renderValueSet(value)
    } else {
      const easedProgress = quarticInOut(absoluteProgress)
      renderValueSet(lastTarget + (value - lastTarget) * easedProgress)
    }
  }, 16)

  const formattedValue = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(renderValue)

  return <Text>{formattedValue}</Text>
}

export default NumberEasing
