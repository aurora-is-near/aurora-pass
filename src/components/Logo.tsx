import { cloneElement } from 'react';
import { Image, View, ViewStyle } from 'react-native';
import { COLORS } from '../constants/theme';

const Logo = ({
  size = 110,
  children,
  style,
}: {
  size?: number;
  children?: JSX.Element;
  style?: ViewStyle;
}) => (
  <View
    style={{
      alignItems: 'center',
      justifyContent: 'center',
      height: size,
      width: size,
      backgroundColor: COLORS.green[600],
      borderRadius: size / 4,
      ...style,
    }}>
    {children ? (
      cloneElement(
        children,
        {
          style: {
            height: size / 2,
            width: size / 2,
          },
        },
        children,
      )
    ) : (
      <Image
        source={require('../images/AuroraTriangleGradient.png')}
        style={{
          height: size / 2,
          width: size / 2,
          resizeMode: 'contain',
        }}
      />
    )}
  </View>
);

export default Logo;
