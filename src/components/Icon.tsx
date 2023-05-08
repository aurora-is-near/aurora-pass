import { useEffect, useState } from 'react';
import { Image, View, ViewStyle } from 'react-native';
import { SvgUri } from 'react-native-svg';
import { COLORS } from '../constants/theme';

const Icon = ({
  url,
  style,
  iconSize,
}: {
  url: string | undefined;
  style?: ViewStyle;
  iconSize: number;
}) => {
  const [isSvg, setIsSvg] = useState(false);

  useEffect(() => {
    if (!url) {
      return;
    }

    (async () => {
      const r = await fetch(url, { method: 'HEAD' });
      const contentType = r.headers.get('content-type');

      setIsSvg(contentType === 'image/svg+xml');
    })();
  }, [url]);

  return (
    <View
      style={{
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        ...style,
      }}>
      {url ? (
        isSvg ? (
          <SvgUri width={iconSize} height={iconSize} uri={url} />
        ) : (
          <Image
            source={{ uri: url }}
            style={{
              height: '100%',
              width: '100%',
              resizeMode: 'contain',
            }}
          />
        )
      ) : null}
    </View>
  );
};

export default Icon;
