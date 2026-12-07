import type { CategoryId } from '@/types';
import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export const CATEGORIES: { id: CategoryId; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
  { id: 'history', icon: 'business' },
  { id: 'nature', icon: 'leaf' },
  { id: 'food', icon: 'restaurant' },
  { id: 'shopping', icon: 'bag-handle' },
  { id: 'hidden', icon: 'sparkles' },
];
