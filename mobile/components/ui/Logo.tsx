import { Image } from 'react-native';

/** TripZen mark: smart compass + voice waves + orbit. Source art lives in assets/branding/tripzen-logo.png. */
export function Logo({ size = 96 }: { size?: number; ring?: boolean }) {
  return (
    <Image
      source={require('../../assets/images/logo-mark.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel="TripZen logo"
    />
  );
}
