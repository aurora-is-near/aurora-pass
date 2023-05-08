import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const CheckIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 48 42" {...rest}>
    <Path
      d="M44.86 2.483a2.375 2.375 0 0 1 .453 3.332L19.98 39.065a2.375 2.375 0 0 1-3.569.238L2.16 25.053a2.375 2.375 0 0 1 3.356-3.357l12.332 12.328L41.535 2.936a2.375 2.375 0 0 1 3.325-.453Z"
      fill={color}
      fillRule="nonzero"
      stroke={color}
      strokeWidth="3"
    />
  </Svg>
);

export default CheckIcon;
