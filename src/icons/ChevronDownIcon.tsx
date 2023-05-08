import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const ChevronDownIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 10 6" {...rest}>
    <Path
      d="M9 1 5 5 1 1"
      stroke={color}
      strokeWidth="1.5"
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default ChevronDownIcon;
