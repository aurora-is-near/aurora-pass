import Svg, { Path } from 'react-native-svg';
import { IconProps } from '../types/custom';

const SearchIcon = ({ color, ...rest }: IconProps) => (
  <Svg viewBox="0 0 14 14" {...rest}>
    <Path
      d="M6.118 1.31a4.807 4.807 0 1 0 0 9.615 4.807 4.807 0 0 0 0-9.614ZM0 6.119a6.118 6.118 0 1 1 10.883 3.837l2.908 2.91a.655.655 0 1 1-.926.926l-2.91-2.908A6.118 6.118 0 0 1 0 6.118Z"
      fill={color}
      fillRule="nonzero"
    />
  </Svg>
);

export default SearchIcon;
