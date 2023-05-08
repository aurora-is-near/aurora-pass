import Success from '../../components/Success';
import { navigate } from '../../utils/RootNavigation';

const Complete = () => (
  <Success
    heading="You're all done!"
    onContinue={() => navigate('Wallet', { backupDone: true })}
  />
);

export default Complete;
