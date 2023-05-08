import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const ChevronUpIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 12 7" {...rest}>
    <Path
      d="m1 6 5-5 5 5"
      stroke={color}
      strokeWidth="1.5"
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default ChevronUpIcon;
