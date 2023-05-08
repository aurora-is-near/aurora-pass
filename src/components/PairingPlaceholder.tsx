import { View } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

const PairingPlaceholder = () => (
  <View
    style={{
      height: 80,
      width: 80,
      marginRight: 10,
      borderRadius: SIZES.lg,
      borderWidth: 1,
      borderColor: COLORS.gray[600],
      borderStyle: 'dashed',
    }}
  />
);

export default PairingPlaceholder;
