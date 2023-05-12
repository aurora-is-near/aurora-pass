import { Platform, Share } from 'react-native';
import { useAnalytics } from './useAnalytics';

type ShareOptions = {
  url: string;
  title?: string;
  message?: string;
};

export const useShare = () => {
  const { logEvent } = useAnalytics();

  const share = async ({ url, title, message }: ShareOptions) => {
    const content = Platform.select({
      android: { message: url, title },
      ios: { message, url },
    });

    const options = Platform.select({
      android: { dialogTitle: title },
      ios: {},
    });

    if (!content) {
      return;
    }

    const result = await Share.share(content, options);

    if (result.action === Share.sharedAction) {
      logEvent('share', {
        method: result.activityType ?? 'Unknown',
      });
    }
  };

  return { share };
};
