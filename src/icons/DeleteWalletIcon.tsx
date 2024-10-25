import Svg, { Circle, Path } from "react-native-svg"
import tw from "../utils/tw"
import { IconPropsWithoutColor } from "../types/custom"

const DeleteWalletIcon = ({ size, height, width }: IconPropsWithoutColor) => (
  <Svg
    fill="none"
    viewBox="0 0 104 80"
    height={size ?? height}
    width={size ?? width}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M72 40c0 17.673-14.327 32-32 32C22.327 72 8 57.673 8 40 8 22.327 22.327 8 40 8c17.673 0 32 14.327 32 32ZM50 30c0 5.523-4.477 10-10 10s-10-4.477-10-10 4.477-10 10-10 10 4.477 10 10ZM40 48c-7.835 0-14.793 3.754-19.173 9.562C25.58 62.748 32.41 66 40 66c7.59 0 14.42-3.252 19.173-8.438C54.793 51.754 47.835 48 40 48Z"
      fill={tw.theme.colors.slate[300]}
    />
    <Circle
      cx="80"
      cy="40"
      r="22"
      fill={tw.theme.colors.rose[200]}
      stroke="#fff"
      strokeWidth="4"
    />
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M83.75 33.732v.189a40.626 40.626 0 0 1 3.232.427.625.625 0 0 1-.214 1.231l-.174-.03-.838 10.893a2.5 2.5 0 0 1-2.492 2.308h-6.528a2.5 2.5 0 0 1-2.492-2.308l-.838-10.892-.174.03a.625.625 0 1 1-.214-1.232 41.03 41.03 0 0 1 3.232-.427v-.19c0-1.303 1.01-2.416 2.346-2.459a43.936 43.936 0 0 1 2.808 0c1.336.043 2.346 1.156 2.346 2.46Zm-5.114-1.21a42.607 42.607 0 0 1 2.728 0c.629.02 1.136.548 1.136 1.21v.094a41.256 41.256 0 0 0-5 0v-.094c0-.662.507-1.19 1.136-1.21Zm-.295 4.954a.625.625 0 0 0-1.25.048l.289 7.5a.625.625 0 0 0 1.25-.048l-.29-7.5Zm4.567.048a.625.625 0 1 0-1.25-.048l-.288 7.5a.625.625 0 1 0 1.25.048l.288-7.5Z"
      fill={tw.theme.colors.rose[600]}
    />
  </Svg>
)

export default DeleteWalletIcon
