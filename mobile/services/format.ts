import type { TFunction } from 'i18next';

export function formatDistance(km: number | null | undefined, t: TFunction): string | null {
  if (km == null || !isFinite(km)) return null;
  const v = km < 1 ? t('common.m', { value: Math.max(10, Math.round((km * 1000) / 10) * 10) }) : t('common.km', { value: km < 10 ? km.toFixed(1) : Math.round(km) });
  return t('common.away', { distance: v });
}
