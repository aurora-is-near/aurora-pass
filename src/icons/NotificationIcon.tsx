import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const NotificationIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 17 18" {...rest} fill={color}>
    <Path d="M1.551 6.924c0 2.178-.526 4.23-1.456 6.04a.863.863 0 0 0 .597 1.242c1.246.259 14.37.259 15.616 0a.868.868 0 0 0 .597-1.241c-.96-1.87-1.46-3.94-1.456-6.04C15.449 3.1 12.338 0 8.5 0 4.662 0 1.551 3.1 1.551 6.924Zm4.52 8.676h4.858a2.4 2.4 0 0 1-2.4 2.4H8.47a2.4 2.4 0 0 1-2.4-2.4Z" />
  </Svg>
);

export default NotificationIcon;
