import { useRef, useState } from 'react';
import { FlatList, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { palette, spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Logo } from '@/components/ui/Logo';
import { Text } from '@/components/ui/Text';
import { Screen } from '@/components/ui/Screen';
import { LanguageSelector } from '@/components/LanguageSheet';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/hooks/useTheme';

const SLIDES: { key: 's1' | 's2' | 's3'; icon: IconName; colors: [string, string] }[] = [
  { key: 's1', icon: 'map', colors: [palette.tealDeep, palette.navy800] },
  { key: 's2', icon: 'mic', colors: [palette.amber, palette.navy800] },
  { key: 's3', icon: 'language', colors: [palette.teal, palette.navy800] },
];

export default function Onboarding() {
  const { t } = useTranslation(); const c = useTheme(); const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0); const list = useRef<FlatList>(null);
  const complete = useSettings((s) => s.completeOnboarding);
  const finish = () => { complete(); router.replace('/(tabs)'); };
  const onViewable = useRef(({ viewableItems }: { viewableItems: { index?: number | null }[] }) => { if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index); }).current;
  const last = index === SLIDES.length - 1;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
        <Logo size={36} />
        <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
          <LanguageSelector />
          {!last && <Button label={t('onboarding.skip')} variant="ghost" onPress={finish} style={{ minHeight: 44, paddingHorizontal: spacing.lg }} />}
        </View>
      </View>
      <FlatList
        ref={list} data={SLIDES} horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyExtractor={(s) => s.key}
        onViewableItemsChanged={onViewable} viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        renderItem={({ item }) => (
          <View style={{ width, padding: spacing.xl, justifyContent: 'center', gap: spacing.xl }}>
            <LinearGradient colors={item.colors} style={{ height: width * 0.8, borderRadius: 36, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={item.icon} size={60} color="#fff" />
              </View>
            </LinearGradient>
            <View style={{ gap: spacing.md }}>
              <Text variant="hero">{t(`onboarding.${item.key}Title`)}</Text>
              <Text muted>{t(`onboarding.${item.key}Body`)}</Text>
            </View>
          </View>
        )}
      />
      <View style={{ padding: spacing.xl, gap: spacing.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }} accessibilityLabel={`${index + 1} / ${SLIDES.length}`}>
          {SLIDES.map((s, i) => <View key={s.key} style={{ width: i === index ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: i === index ? c.primary : c.surfaceAlt }} />)}
        </View>
        <Button label={last ? t('onboarding.start') : t('onboarding.next')} onPress={() => (last ? finish() : list.current?.scrollToIndex({ index: index + 1 }))} />
      </View>
    </Screen>
  );
}
