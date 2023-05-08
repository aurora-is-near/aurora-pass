import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const OpenLinkIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 9 9" {...rest}>
    <Path
      d="M1.4 7.678 8.155.922m0 0h-6.08m6.08 0v6.08"
      stroke={color}
      strokeWidth="1.33"
      fill="none"
      fillRule="evenodd"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default OpenLinkIcon;
