import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, Share, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CATEGORIES } from '@/constants/categories';
import { fonts, palette, radius, spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { ErrorState } from '@/components/ui/StateViews';
import { ApiError } from '@/services/api';
import { tripApi } from '@/services/places';
import { useSettings } from '@/store/settings';
import { useTrips } from '@/store/trips';
import { useTheme } from '@/hooks/useTheme';
import type { CategoryId, TripPlan } from '@/types';

type Pace = 'relaxed' | 'balanced' | 'packed';
const mapsUrl = (title: string, dest: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${title}, ${dest}`)}`;
const asText = (p: TripPlan) => [`${p.title}`, p.summary, ...p.days.flatMap((d) => [`\nDay ${d.day}: ${d.theme}`, ...d.items.map((i) => `• ${i.time} — ${i.title}: ${i.description}`)]), p.tips.length ? `\nTips:\n${p.tips.map((x) => `• ${x}`).join('\n')}` : '', '\n— planned with TripZen'].join('\n');

export default function Trip() {
  const { t } = useTranslation(); const c = useTheme(); const lang = useSettings((s) => s.language);
  const params = useLocalSearchParams<{ id?: string; dest?: string; lat?: string; lon?: string }>();
  const trips = useTrips();
  const stored = params.id ? trips.get(params.id) : undefined;

  const [dest, setDest] = useState(params.dest ?? '');
  const [days, setDays] = useState(3); const [pace, setPace] = useState<Pace>('balanced'); const [interests, setInterests] = useState<CategoryId[]>([]);
  const [plan, setPlan] = useState<TripPlan | null>(stored?.plan ?? null);
  const [savedId, setSavedId] = useState<string | null>(stored?.id ?? null);
  const [loading, setLoading] = useState(false); const [error, setError] = useState<ApiError | null>(null); const [step, setStep] = useState(0);
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => () => ctrl.current?.abort(), []);
  useEffect(() => {
    if (!loading) return;
    const id = setInterval(() => setStep((s) => (s + 1) % 4), 3500);
    return () => clearInterval(id);
  }, [loading]);

  const generate = async () => {
    if (dest.trim().length < 2) return;
    ctrl.current?.abort(); const c2 = new AbortController(); ctrl.current = c2;
    setLoading(true); setError(null); setStep(0);
    try {
      const lat = params.lat ? Number(params.lat) : undefined, lon = params.lon ? Number(params.lon) : undefined;
      const p = await tripApi.plan({ destination: dest.trim(), lat, lon, days, pace, interests, language: lang }, c2.signal);
      if (!c2.signal.aborted) { setPlan(p); setSavedId(null); }
    } catch (e) { if (!c2.signal.aborted) setError(e instanceof ApiError ? e : new ApiError('UNKNOWN', String(e))); }
    finally { if (!c2.signal.aborted) setLoading(false); }
  };

  const toggleInterest = (id: CategoryId) => setInterests((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const field = { color: c.text, fontFamily: fonts.body, fontSize: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md } as const;
  const steps = [t('trip.step1'), t('trip.step2'), t('trip.step3'), t('trip.step4')];

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg }}>
      <IconButton icon="chevron-back" label={t('common.back')} onPress={() => router.back()} />
      <Text variant="heading" style={{ flex: 1 }} accessibilityRole="header">{plan ? t('trip.yourTrip') : t('trip.title')}</Text>
    </View>
  );

  if (plan) {
    const saved = !!savedId && !!trips.get(savedId);
    return (
      <Screen>
        {header}
        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.lg, paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
          <LinearGradient colors={[palette.purple, palette.blueDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm }}>
            <Text variant="caption" color="rgba(255,255,255,0.85)">{`${plan.destination.toUpperCase()} · ${plan.days_count} ${t('trip.daysUnit')}`}</Text>
            <Text variant="hero" color="#fff" style={{ fontSize: 26, lineHeight: 32 }}>{plan.title}</Text>
            <Text color="rgba(255,255,255,0.92)">{plan.summary}</Text>
            {plan.bestTime ? <Text variant="caption" color="rgba(255,255,255,0.85)">{`🗓️ ${t('trip.bestTime')}: ${plan.bestTime}`}</Text> : null}
          </LinearGradient>

          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button label={saved ? t('trip.saved') : t('trip.save')} icon={saved ? 'checkmark-circle' : 'bookmark-outline'} variant={saved ? 'secondary' : 'primary'} style={{ flex: 1 }}
              onPress={() => { if (!saved) setSavedId(trips.save(plan)); }} />
            <Button label={t('place.share')} icon="share-social-outline" variant="secondary" style={{ flex: 1 }} onPress={() => Share.share({ message: asText(plan) }).catch(() => {})} />
          </View>

          {plan.days.map((d, di) => (
            <Animated.View key={d.day} entering={FadeInDown.delay(di * 90).duration(420)} style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, padding: spacing.lg, gap: spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}><Text variant="bodyStrong" color={c.textOnAccent}>{d.day}</Text></View>
                <View style={{ flex: 1 }}><Text variant="label" muted>{`${t('trip.day').toUpperCase()} ${d.day}`}</Text><Text variant="bodyStrong">{d.theme}</Text></View>
              </View>
              {d.items.map((it, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: spacing.md }}>
                  <View style={{ alignItems: 'center', width: 14 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.secondary, marginTop: 6 }} />
                    {i < d.items.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: c.border, marginTop: 2 }} />}
                  </View>
                  <View style={{ flex: 1, paddingBottom: spacing.md, gap: 2 }}>
                    <Text variant="caption" color={c.secondary}>{`${it.time}${it.area ? ` · ${it.area}` : ''}`}</Text>
                    <Text variant="bodyStrong">{it.title}</Text>
                    <Text muted>{it.description}</Text>
                    <Pressable accessibilityRole="link" accessibilityLabel={`${t('trip.openMaps')}: ${it.title}`} onPress={() => Linking.openURL(mapsUrl(it.title, plan.destination)).catch(() => {})} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 4 }}>
                      <Icon name="navigate-outline" size={16} color={c.primary} /><Text variant="caption" color={c.primary}>{t('trip.openMaps')}</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </Animated.View>
          ))}

          {plan.tips.length > 0 && (
            <View style={{ gap: spacing.sm }}>
              <Text variant="title" accessibilityRole="header">{t('trip.tips')}</Text>
              {plan.tips.map((x, i) => <View key={i} style={{ flexDirection: 'row', gap: spacing.sm }}><Icon name="bulb-outline" size={18} color={c.primary} /><Text style={{ flex: 1 }}>{x}</Text></View>)}
            </View>
          )}
          <Text variant="caption" muted>{t('trip.disclaimer')}</Text>
          {!stored && <Button label={t('trip.newPlan')} variant="ghost" onPress={() => { setPlan(null); setSavedId(null); }} />}
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen>
      {header}
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.xl, paddingBottom: spacing.xxxl }} keyboardShouldPersistTaps="handled">
        {loading ? (
          <View style={{ alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xxxl }} accessibilityLiveRegion="polite">
            <ActivityIndicator size="large" color={c.primary} />
            <Text variant="heading" style={{ textAlign: 'center' }}>{steps[step]}</Text>
            <Text muted style={{ textAlign: 'center' }}>{t('trip.wait')}</Text>
            <Button label={t('common.cancel')} variant="ghost" onPress={() => { ctrl.current?.abort(); setLoading(false); }} />
          </View>
        ) : (
          <>
            <Text muted>{t('trip.subtitle')}</Text>
            <View style={{ gap: spacing.sm }}>
              <Text variant="label" muted>{t('trip.where').toUpperCase()}</Text>
              <TextInput accessibilityLabel={t('trip.where')} value={dest} onChangeText={setDest} placeholder={t('trip.wherePlaceholder')} placeholderTextColor={c.textMuted} style={field} returnKeyType="done" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }} keyboardShouldPersistTaps="handled">
                {['Jaipur', 'Goa', 'Kerala', 'Hampi', 'Varanasi', 'Mysuru', 'Leh Ladakh'].map((d) => <Chip key={d} label={d} selected={dest.trim().toLowerCase() === d.toLowerCase()} onPress={() => setDest(d)} />)}
              </ScrollView>
            </View>
            <View style={{ gap: spacing.sm }}>
              <Text variant="label" muted>{t('trip.howLong').toUpperCase()}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
                <IconButton icon="remove" label={t('trip.fewer')} onPress={() => setDays((d) => Math.max(1, d - 1))} />
                <Text variant="hero" style={{ minWidth: 70, textAlign: 'center' }} accessibilityLabel={`${days} ${t('trip.daysUnit')}`}>{days}</Text>
                <IconButton icon="add" label={t('trip.more')} onPress={() => setDays((d) => Math.min(7, d + 1))} />
                <Text muted>{t('trip.daysUnit')}</Text>
              </View>
            </View>
            <View style={{ gap: spacing.sm }}>
              <Text variant="label" muted>{t('trip.pace').toUpperCase()}</Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
                {(['relaxed', 'balanced', 'packed'] as Pace[]).map((p) => <Chip key={p} label={t(`trip.${p}`)} selected={pace === p} onPress={() => setPace(p)} />)}
              </View>
            </View>
            <View style={{ gap: spacing.sm }}>
              <Text variant="label" muted>{t('trip.interests').toUpperCase()}</Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
                {CATEGORIES.map((cat) => <Chip key={cat.id} icon={cat.icon} label={t(`categories.${cat.id}`)} selected={interests.includes(cat.id)} onPress={() => toggleInterest(cat.id)} />)}
              </View>
            </View>
            {error ? <ErrorState error={error} /> : null}
            <Button label={t('trip.generate')} icon="sparkles" disabled={dest.trim().length < 2} onPress={generate} />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
