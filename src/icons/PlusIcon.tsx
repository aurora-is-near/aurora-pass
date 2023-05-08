import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const PlusIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 16 16" {...rest}>
    <Path
      d="M8 5.667v4.666M10.333 8H5.667M15 8A7 7 0 1 1 1 8a7 7 0 0 1 14 0h0Z"
      stroke={color}
      strokeWidth="1.5"
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default PlusIcon;
