import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const InfoIcon = ({ color, ...rest }: IconProps) => (
  <Svg fill={color} strokeWidth="0" viewBox="0 0 24 24" {...rest}>
    <Path
      d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"
      stroke="none"
    />
    <Path d="M11 11h2v6h-2zm0-4h2v2h-2z" stroke="none" />
  </Svg>
);

export default InfoIcon;
