import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { palette } from '@/constants/theme';
import { Icon } from '@/components/ui/Icon';

/** Wikipedia/Commons photo with a graceful gradient fallback (never a fake photo). */
export function PlaceImage({ uri, style, label }: { uri?: string | null; style?: StyleProp<ViewStyle>; label?: string }) {
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: palette.navy700 }, style]} accessibilityRole="image" accessibilityLabel={label}>
      {uri ? (
        <Image source={{ uri }} style={{ flex: 1 }} contentFit="cover" transition={250} recyclingKey={uri} />
      ) : (
        <LinearGradient colors={[palette.navy700, palette.tealDeep]} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="image-outline" size={32} color="rgba(255,255,255,0.6)" />
        </LinearGradient>
      )}
    </View>
  );
}
