import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const ProfileIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 48 62" {...rest}>
    <Path
      d="M-.02 51.844A30.712 30.712 0 0 1 24 40.308a30.712 30.712 0 0 1 24.02 11.536A33.74 33.74 0 0 1 24 61.846 33.74 33.74 0 0 1-.02 51.844Zm39.405-36.152c0 8.497-6.888 15.385-15.385 15.385S8.615 24.189 8.615 15.692C8.615 7.196 15.503.308 24 .308s15.385 6.888 15.385 15.384Z"
      fill={color}
      fillRule="evenodd"
    />
  </Svg>
);

export default ProfileIcon;
