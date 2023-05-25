import React, { FunctionComponent, useState } from 'react';
import ToastMessage, { BaseToast, BaseToastProps } from 'react-native-toast-message';
import { ScreenReaderOnlyText } from './ScreenReaderOnlyText';
import { COLORS, SIZES } from '../constants/theme';

type ThemedToastProps = {
  backgroundColor: string;
  color: string;
  showLiveRegion: boolean;
  accessibilityLiveRegion?: 'assertive' | 'none' | 'polite';
  text1?: string;
  text2?: string;
};

const ThemedToast: FunctionComponent<ThemedToastProps> = ({
  backgroundColor,
  color,
  showLiveRegion,
  accessibilityLiveRegion = 'assertive',
  text1,
  text2,
  ...restProps
}) => {
  // to make the liveRegion read the content when the same modal is shown multiple times
  const text = showLiveRegion ? [text1, text2].join(' ') : '';

  return (
    <>
      <BaseToast
        {...restProps}
        text1={text1}
        text2={text2}
        // eslint-disable-next-line react-native/no-inline-styles
        contentContainerStyle={{
          paddingHorizontal: 10,
          paddingVertical: 5,
        }}
        text1Style={{ color }}
        text2Style={{ color }}
        text1NumberOfLines={2}
        text2NumberOfLines={2}

        style={{
          alignItems: 'center',
          backgroundColor,
          borderColor: color,
          borderWidth: 1,
          borderLeftWidth: 1,
          borderLeftColor: color,
          padding: SIZES.sm,
          display: !!(text1 ?? text2) ? 'flex' : 'none',
        }}
      />

      <ScreenReaderOnlyText
        accessibilityLiveRegion={accessibilityLiveRegion}>
        {text}
      </ScreenReaderOnlyText>
    </>
  );
};

export const Toast: FunctionComponent = () => {
  const [showLiveRegion, setShowLiveRegion] = useState(false);

  const toastConfig = {
    success: (props: BaseToastProps) => (
      <ThemedToast
        {...props}
        showLiveRegion={showLiveRegion}
        text1={props.text1}
        text2={props.text2}
        backgroundColor={COLORS.green[300]}
        color={COLORS.green[700]}
        accessibilityLiveRegion="polite"
      />
    ),
    warning: (props: BaseToastProps) => (
      <ThemedToast
        {...props}
        showLiveRegion={showLiveRegion}
        text1={props.text1}
        text2={props.text2}
        backgroundColor={COLORS.yellow[300]}
        color={COLORS.yellow[600]}
      />
    ),
    error: (props: BaseToastProps) => (
      <ThemedToast
        {...props}
        showLiveRegion={showLiveRegion}
        text1={props.text1}
        text2={props.text2}
        backgroundColor={COLORS.red[300]}
        color={COLORS.red[700]}
      />
    ),
  };

  return (
    <ToastMessage
      config={toastConfig}
      position="bottom"
      onHide={() => {
        setShowLiveRegion(false);
      }}
      onShow={() => {
        setShowLiveRegion(true);
      }}
    />
  );
};
