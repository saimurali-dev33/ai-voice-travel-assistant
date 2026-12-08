import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { fonts, radius, spacing } from '@/constants/theme';
import { PlaceMap } from '@/features/map/PlaceMap';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Icon, type IconName } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { EmptyState } from '@/components/ui/StateViews';
import { useTheme } from '@/hooks/useTheme';
import { openPlace } from '@/services/navigation';
import { useJourney, type ExpenseCategory } from '@/store/journey';

type Tab = 'visited' | 'journal' | 'budget';
const TABS: { id: Tab; icon: IconName }[] = [{ id: 'visited', icon: 'flag' }, { id: 'journal', icon: 'book' }, { id: 'budget', icon: 'wallet' }];
const CATS: { id: ExpenseCategory; icon: IconName }[] = [{ id: 'food', icon: 'restaurant' }, { id: 'stay', icon: 'bed' }, { id: 'transport', icon: 'bus' }, { id: 'tickets', icon: 'ticket' }, { id: 'shopping', icon: 'bag-handle' }, { id: 'other', icon: 'ellipsis-horizontal' }];
const inr = (n: number) => `₹ ${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const day = (at: number) => new Date(at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const useField = () => {
  const c = useTheme();
  return { color: c.text, fontFamily: fonts.body, fontSize: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md } as const;
};
function Card({ children, i = 0 }: { children: React.ReactNode; i?: number }) {
  const c = useTheme();
  return <Animated.View entering={FadeInDown.delay(Math.min(i, 8) * 40).duration(300)} style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, padding: spacing.lg, gap: spacing.xs }}>{children}</Animated.View>;
}

function Visited() {
  const { t } = useTranslation(); const c = useTheme(); const visited = useJourney((s) => s.visited); const toggle = useJourney((s) => s.toggleVisited);
  const places = useMemo(() => visited.map((v) => v.place), [visited]);
  if (!visited.length) return <EmptyState icon="flag-outline" title={t('journey.noVisited')} body={t('journey.noVisitedBody')} action={{ label: t('journey.explore'), onPress: () => router.replace('/(tabs)') }} />;
  return (
    <View style={{ gap: spacing.md }}>
      <Card><Text variant="label" muted>{t('journey.passport').toUpperCase()}</Text><Text variant="hero" color={c.primary}>{visited.length}</Text><Text muted>{t('journey.placesVisited', { count: visited.length })}</Text></Card>
      <PlaceMap places={places} interactive={false} style={{ height: 200, borderRadius: radius.lg }} />
      {visited.map((v, i) => (
        <Card key={v.place.id} i={i}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Pressable accessibilityRole="button" accessibilityLabel={v.place.name} onPress={() => openPlace(v.place)} style={{ flex: 1 }}>
              <Text variant="bodyStrong" numberOfLines={1}>{v.place.name}</Text>
              <Text variant="caption" muted numberOfLines={1}>{`${v.place.address || v.place.category} · ${day(v.at)}`}</Text>
            </Pressable>
            <IconButton icon="close" label={t('journey.unvisit')} filled={false} size={40} onPress={() => toggle(v.place)} color={c.textMuted} />
          </View>
        </Card>
      ))}
      <Button label={t('place.share')} icon="share-social-outline" variant="secondary" onPress={() => Share.share({ message: `${t('journey.shareText', { count: visited.length })}\n${visited.map((v) => `• ${v.place.name}`).join('\n')}\n— TripZen` }).catch(() => {})} />
    </View>
  );
}

function Journal() {
  const { t } = useTranslation(); const c = useTheme(); const field = useField();
  const { journal, visited, addEntry, removeEntry } = useJourney(); const [text, setText] = useState(''); const [place, setPlace] = useState<string | undefined>();
  const save = () => { if (text.trim()) { addEntry(text, place); setText(''); setPlace(undefined); } };
  return (
    <View style={{ gap: spacing.md }}>
      <TextInput accessibilityLabel={t('journey.writeEntry')} value={text} onChangeText={setText} placeholder={t('journey.writeEntry')} placeholderTextColor={c.textMuted} multiline maxLength={1000} style={{ ...field, minHeight: 110, textAlignVertical: 'top' }} />
      {visited.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }} keyboardShouldPersistTaps="handled">
          {visited.slice(0, 12).map((v) => <Chip key={v.place.id} icon="location" label={v.place.name} selected={place === v.place.name} onPress={() => setPlace(place === v.place.name ? undefined : v.place.name)} />)}
        </ScrollView>
      )}
      <Button label={t('journey.saveEntry')} icon="create-outline" disabled={!text.trim()} onPress={save} />
      {journal.length === 0 ? <Text muted style={{ textAlign: 'center', paddingVertical: spacing.lg }}>{t('journey.noJournal')}</Text> : journal.map((e, i) => (
        <Card key={e.id} i={i}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text variant="caption" color={c.secondary} style={{ flex: 1 }}>{`${day(e.at)}${e.placeName ? ` · ${e.placeName}` : ''}`}</Text>
            <IconButton icon="trash-outline" label={t('trip.delete')} filled={false} size={36} onPress={() => removeEntry(e.id)} color={c.danger} />
          </View>
          <Text>{e.text}</Text>
        </Card>
      ))}
    </View>
  );
}

function Budget() {
  const { t } = useTranslation(); const c = useTheme(); const field = useField();
  const { expenses, budget, setBudget, addExpense, removeExpense, clearExpenses } = useJourney();
  const [amt, setAmt] = useState(''); const [cat, setCat] = useState<ExpenseCategory>('food'); const [note, setNote] = useState(''); const [bud, setBud] = useState(budget ? String(budget) : '');
  const spent = expenses.reduce((a, e) => a + e.amount, 0); const left = budget - spent;
  const byCat = CATS.map((k) => ({ ...k, total: expenses.filter((e) => e.category === k.id).reduce((a, e) => a + e.amount, 0) })).filter((k) => k.total > 0);
  const n = Number(amt.replace(/,/g, ''));
  const add = () => { if (isFinite(n) && n > 0) { addExpense(n, cat, note); setAmt(''); setNote(''); } };
  const confirmClear = () => Alert.alert(t('journey.clearExpenses'), t('journey.clearExpensesConfirm'), [{ text: t('common.cancel'), style: 'cancel' }, { text: t('journey.clearExpenses'), style: 'destructive', onPress: clearExpenses }]);
  return (
    <View style={{ gap: spacing.md }}>
      <Card>
        <Text variant="label" muted>{t('journey.tripBudget').toUpperCase()}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Text variant="hero" color={c.secondary}>₹</Text>
          <TextInput accessibilityLabel={t('journey.tripBudget')} value={bud} onChangeText={(v) => { setBud(v); const x = Number(v.replace(/,/g, '')); setBudget(isFinite(x) ? x : 0); }} keyboardType="number-pad" placeholder="0" placeholderTextColor={c.textMuted} maxLength={9} style={{ flex: 1, color: c.text, fontFamily: fonts.bodySemi, fontSize: 28 }} />
        </View>
        {budget > 0 && (
          <View style={{ gap: 6, marginTop: spacing.sm }}>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}><View style={{ width: `${Math.min(100, (spent / budget) * 100)}%`, height: 10, backgroundColor: left < 0 ? c.danger : c.primary }} /></View>
            <Text variant="caption" color={left < 0 ? c.danger : undefined} muted={left >= 0}>{left >= 0 ? t('journey.left', { amount: inr(left) }) : t('journey.over', { amount: inr(-left) })}</Text>
          </View>
        )}
      </Card>
      <Card><Text variant="label" muted>{t('journey.spent').toUpperCase()}</Text><Text variant="hero" color={c.primary}>{inr(spent)}</Text>
        {byCat.map((k) => <View key={k.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingTop: 4 }}><Icon name={k.icon} size={16} color={c.secondary} /><Text variant="caption" style={{ flex: 1 }}>{t(`journey.cat_${k.id}`)}</Text><Text variant="caption">{inr(k.total)}</Text></View>)}
      </Card>
      <Text variant="label" muted>{t('journey.addExpense').toUpperCase()}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }} keyboardShouldPersistTaps="handled">
        {CATS.map((k) => <Chip key={k.id} icon={k.icon} label={t(`journey.cat_${k.id}`)} selected={cat === k.id} onPress={() => setCat(k.id)} />)}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <TextInput accessibilityLabel={t('toolkit.amount')} value={amt} onChangeText={setAmt} keyboardType="decimal-pad" placeholder="₹ 0" placeholderTextColor={c.textMuted} maxLength={9} style={{ ...field, width: 120 }} />
        <TextInput accessibilityLabel={t('journey.note')} value={note} onChangeText={setNote} onSubmitEditing={add} placeholder={t('journey.note')} placeholderTextColor={c.textMuted} maxLength={60} style={{ ...field, flex: 1 }} />
      </View>
      <Button label={t('journey.add')} icon="add" disabled={!(isFinite(n) && n > 0)} onPress={add} />
      {expenses.map((e, i) => (
        <Card key={e.id} i={i}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Icon name={CATS.find((k) => k.id === e.category)?.icon ?? 'ellipsis-horizontal'} color={c.secondary} />
            <View style={{ flex: 1 }}><Text variant="bodyStrong">{inr(e.amount)}</Text><Text variant="caption" muted numberOfLines={1}>{`${t(`journey.cat_${e.category}`)}${e.note ? ` · ${e.note}` : ''} · ${day(e.at)}`}</Text></View>
            <IconButton icon="close" label={t('journey.remove')} filled={false} size={40} onPress={() => removeExpense(e.id)} color={c.textMuted} />
          </View>
        </Card>
      ))}
      {expenses.length > 0 && <Button label={t('journey.clearExpenses')} variant="ghost" onPress={confirmClear} />}
    </View>
  );
}

export default function Journey() {
  const { t } = useTranslation(); const [tab, setTab] = useState<Tab>('visited');
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg }}>
        <IconButton icon="chevron-back" label={t('common.back')} onPress={() => router.back()} />
        <Text variant="heading" style={{ flex: 1 }} accessibilityRole="header">{t('journey.title')}</Text>
      </View>
      <View style={{ paddingBottom: spacing.sm }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
          {TABS.map((x) => <Chip key={x.id} icon={x.icon} label={t(`journey.${x.id}`)} selected={tab === x.id} onPress={() => setTab(x.id)} />)}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {tab === 'visited' ? <Visited /> : tab === 'journal' ? <Journal /> : <Budget />}
      </ScrollView>
    </Screen>
  );
}
