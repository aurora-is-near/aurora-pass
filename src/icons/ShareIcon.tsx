import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const ShareIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 16 18" {...rest}>
    <Path
      d="M4.75 7h-1.5A2.25 2.25 0 0 0 1 9.25v5a2.25 2.25 0 0 0 2.25 2.25h9a2.25 2.25 0 0 0 2.25-2.25v-5A2.25 2.25 0 0 0 12.25 7h-1.5m0-3-3-3m0 0-3 3m3-3v10.75"
      stroke={color}
      strokeWidth={1.5}
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default ShareIcon;
