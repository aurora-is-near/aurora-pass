import { View } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

const PullTab = ({ light }: { light?: boolean }) => (
  <View
    style={{
      position: 'absolute',
      alignSelf: 'center',
      alignItems: 'center',
      width: '100%',
      top: SIZES.sm,
    }}>
    <View
      style={{
        width: 36,
        backgroundColor: light
          ? COLORS.transparentWhite(100)
          : COLORS.transparentBlack(200),
        borderRadius: SIZES.full,
        height: 5,
      }}
    />
  </View>
);

export default PullTab;
