import { Redirect } from 'expo-router';

import { useSettings } from '@/store/settings';

export default function Index() {
  const onboarded = useSettings((state) => state.onboarded);
  return <Redirect href={onboarded ? '/home' : '/get-in'} />;
}
