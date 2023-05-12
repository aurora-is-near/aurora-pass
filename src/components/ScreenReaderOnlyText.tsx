import React from 'react';
import { AccessibilityProps, StyleSheet, Text, View } from 'react-native';

type ScreenReaderOnlyTextProps = AccessibilityProps & {
  children: string;
};

export const ScreenReaderOnlyText = ({
  children,
  ...restProps
}: ScreenReaderOnlyTextProps) => (
  <View style={styles.container}>
    <Text {...restProps}>
      {children}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    border: 0,
    height: 1,
    margin: -1,
    overflow: 'hidden',
    padding: 0,
    position: 'absolute',
    width: 1,
  },
});
