import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const ArrowRightIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 19 16" {...rest}>
    <Path
      d="m10.833 1.381 6.667 6.5m0 0-6.667 6.5m6.667-6.5h-16"
      stroke={color}
      strokeWidth="2.08"
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default ArrowRightIcon;
