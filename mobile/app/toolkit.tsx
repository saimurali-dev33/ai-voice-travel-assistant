import { useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CURRENCIES, EMERGENCY, PHRASES, PHRASE_LANGS } from '@/constants/toolkit';
import { getLanguage } from '@/constants/languages';
import { fonts, radius, spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Icon, type IconName } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAsync } from '@/hooks/useAsync';
import { useTheme } from '@/hooks/useTheme';
import { speak } from '@/services/speech';
import { useSettings } from '@/store/settings';
import { usePacking } from '@/store/packing';

type Tab = 'phrases' | 'emergency' | 'currency' | 'packing';
const TABS: { id: Tab; icon: IconName }[] = [{ id: 'phrases', icon: 'chatbubble-ellipses' }, { id: 'emergency', icon: 'call' }, { id: 'currency', icon: 'cash' }, { id: 'packing', icon: 'checkbox' }];

function Card({ children, i = 0 }: { children: React.ReactNode; i?: number }) {
  const c = useTheme();
  return <Animated.View entering={FadeInDown.delay(Math.min(i, 8) * 40).duration(300)} style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, padding: spacing.lg, gap: spacing.xs }}>{children}</Animated.View>;
}

function Phrases() {
  const { t } = useTranslation(); const c = useTheme(); const app = useSettings((s) => s.language); const rate = useSettings((s) => s.speechRate);
  const [lang, setLang] = useState<(typeof PHRASE_LANGS)[number]>(app !== 'en' && PHRASE_LANGS.includes(app as never) ? (app as never) : 'hi');
  return (
    <View style={{ gap: spacing.md }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {PHRASE_LANGS.map((l) => <Chip key={l} label={getLanguage(l).native} selected={lang === l} onPress={() => setLang(l)} />)}
      </ScrollView>
      {PHRASES.map((p, i) => (
        <Card key={p.en} i={i}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="caption" muted>{p.en}</Text>
              <Text variant="title" style={{ fontSize: 22, lineHeight: 30 }}>{p[lang]}</Text>
            </View>
            <IconButton icon="volume-high" label={`${t('toolkit.speak')}: ${p.en}`} onPress={() => speak(p[lang], { lang, rate })} color={c.primary} />
          </View>
        </Card>
      ))}
      <Text variant="caption" muted>{t('toolkit.phraseNote')}</Text>
    </View>
  );
}

function Emergency() {
  const { t } = useTranslation(); const c = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <Text muted>{t('toolkit.emergencyNote')}</Text>
      {EMERGENCY.map((e, i) => (
        <Pressable key={e.key} accessibilityRole="button" accessibilityLabel={`${t(`toolkit.em_${e.key}`)} ${e.number}`} onPress={() => Linking.openURL(`tel:${e.number}`).catch(() => {})}>
          <Card i={i}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}><Icon name={e.icon} color={e.key === 'all' ? c.danger : c.primary} /></View>
              <Text variant="bodyStrong" style={{ flex: 1 }}>{t(`toolkit.em_${e.key}`)}</Text>
              <Text variant="title" color={c.primary}>{e.number}</Text>
              <Icon name="call-outline" color={c.secondary} />
            </View>
          </Card>
        </Pressable>
      ))}
    </View>
  );
}

function Currency() {
  const { t } = useTranslation(); const c = useTheme();
  const [cur, setCur] = useState<(typeof CURRENCIES)[number]>('USD'); const [amt, setAmt] = useState('100');
  // Frankfurter: free, no key. Last rates are saved on the device so this still works offline.
  const fx = useAsync(async (sig) => {
    const r = await fetch(`https://api.frankfurter.dev/v1/latest?base=INR&symbols=${CURRENCIES.join(',')}`, { signal: sig });
    if (!r.ok) throw new Error('fx');
    return (await r.json()) as { date: string; rates: Record<string, number> };
  }, [], 'fx:INR');
  const n = Number(amt.replace(/,/g, '')); const rate = fx.data?.rates[cur];
  const inr = useMemo(() => (rate && isFinite(n) ? n / rate : null), [rate, n]);
  const fmt = (v: number) => v.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  return (
    <View style={{ gap: spacing.md }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {CURRENCIES.map((k) => <Chip key={k} label={k} selected={cur === k} onPress={() => setCur(k)} />)}
      </ScrollView>
      <Card>
        <Text variant="label" muted>{t('toolkit.youHave').toUpperCase()}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Text variant="hero" color={c.secondary}>{cur}</Text>
          <TextInput accessibilityLabel={t('toolkit.amount')} value={amt} onChangeText={setAmt} keyboardType="decimal-pad" maxLength={12} style={{ flex: 1, color: c.text, fontFamily: fonts.bodySemi, fontSize: 28 }} />
        </View>
      </Card>
      <Card>
        <Text variant="label" muted>{t('toolkit.inRupees').toUpperCase()}</Text>
        <Text variant="hero" color={c.primary}>{inr != null ? `₹ ${fmt(inr)}` : fx.loading ? '…' : '—'}</Text>
        {rate ? <Text variant="caption" muted>{`1 ${cur} = ₹ ${fmt(1 / rate)} · ${fx.data?.date}`}</Text> : null}
        {fx.error && !fx.data ? <Text variant="caption" color={c.danger}>{t('toolkit.ratesError')}</Text> : null}
      </Card>
      <Text variant="caption" muted>{t('toolkit.fxNote')}</Text>
    </View>
  );
}

function Packing() {
  const { t } = useTranslation(); const c = useTheme();
  const { items, toggle, add, remove, reset } = usePacking(); const [txt, setTxt] = useState('');
  const done = items.filter((i) => i.done).length;
  const submit = () => { if (txt.trim()) { add(txt); setTxt(''); } };
  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.xs }}>
        <Text variant="caption" muted>{t('toolkit.packed', { done, total: items.length })}</Text>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}><View style={{ width: `${items.length ? (done / items.length) * 100 : 0}%`, height: 8, backgroundColor: c.primary }} /></View>
      </View>
      {items.map((it) => (
        <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border }}>
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: it.done }} accessibilityLabel={it.label} onPress={() => toggle(it.id)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg }}>
            <Icon name={it.done ? 'checkbox' : 'square-outline'} color={it.done ? c.primary : c.textMuted} />
            <Text style={{ flex: 1, textDecorationLine: it.done ? 'line-through' : 'none', opacity: it.done ? 0.55 : 1 }}>{it.label}</Text>
          </Pressable>
          <IconButton icon="close" label={t('toolkit.removeItem')} filled={false} size={40} onPress={() => remove(it.id)} color={c.textMuted} />
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
        <TextInput accessibilityLabel={t('toolkit.addItem')} value={txt} onChangeText={setTxt} onSubmitEditing={submit} placeholder={t('toolkit.addItem')} placeholderTextColor={c.textMuted} maxLength={60}
          style={{ flex: 1, color: c.text, fontFamily: fonts.body, fontSize: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md }} />
        <Button label={t('saved.create')} onPress={submit} disabled={!txt.trim()} />
      </View>
      <Button label={t('toolkit.resetList')} variant="ghost" onPress={reset} />
    </View>
  );
}

export default function Toolkit() {
  const { t } = useTranslation(); const [tab, setTab] = useState<Tab>('phrases');
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg }}>
        <IconButton icon="chevron-back" label={t('common.back')} onPress={() => router.back()} />
        <Text variant="heading" style={{ flex: 1 }} accessibilityRole="header">{t('toolkit.title')}</Text>
      </View>
      <View style={{ paddingBottom: spacing.sm }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
          {TABS.map((x) => <Chip key={x.id} icon={x.icon} label={t(`toolkit.${x.id}`)} selected={tab === x.id} onPress={() => setTab(x.id)} />)}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {tab === 'phrases' ? <Phrases /> : tab === 'emergency' ? <Emergency /> : tab === 'currency' ? <Currency /> : <Packing />}
      </ScrollView>
    </Screen>
  );
}
