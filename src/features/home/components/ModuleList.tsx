import { Check, ChevronRight, CircleDot, Clock, Lock } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import type { LucideIcon } from '@/components/icons';
import { AppText, Icon, PressableScale } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { ModuleStatus } from '@/lib/progress';

import type { HomeModule } from '../homeData';

export type ModuleListProps = {
  modules: readonly HomeModule[];
  onOpenLesson: (lessonId: string) => void;
};

type StatusStyle = {
  icon: LucideIcon;
  iconContainer: string;
  iconColor: string;
  border: string;
  dimmed: boolean;
};

// DESIGN.md §5 "Parcours": completed = success check, in progress = primary-border + dot + chevron,
// locked = opacity-70 + lock on surface-subtle. Coming soon looks locked, with a clock.
const STATUS_STYLES: Record<ModuleStatus, StatusStyle> = {
  completed: {
    icon: Check,
    iconContainer: 'bg-success-container',
    iconColor: 'text-success',
    border: 'border-outline-variant',
    dimmed: false,
  },
  'in-progress': {
    icon: CircleDot,
    iconContainer: 'bg-primary-container',
    iconColor: 'text-primary',
    border: 'border-primary-border',
    dimmed: false,
  },
  locked: {
    icon: Lock,
    iconContainer: 'bg-surface-subtle',
    iconColor: 'text-on-surface-muted',
    border: 'border-outline-variant',
    dimmed: true,
  },
  'coming-soon': {
    icon: Clock,
    iconContainer: 'bg-surface-subtle',
    iconColor: 'text-on-surface-muted',
    border: 'border-outline-variant',
    dimmed: true,
  },
};

type ModuleRowProps = {
  module: HomeModule;
  onOpenLesson: (lessonId: string) => void;
};

function ModuleRow({ module, onOpenLesson }: ModuleRowProps) {
  const style = STATUS_STYLES[module.status];
  // min-h-14 (56 px) keeps the touch target above 44 px.
  const rowClass = cn(
    'min-h-14 flex-row items-center justify-between gap-3 rounded-lg border bg-surface-card px-4 py-3',
    style.border,
    style.dimmed && 'opacity-70',
  );

  const content: ReactNode = (
    <>
      <View className="flex-1 flex-row items-center gap-3">
        <View className={cn('h-8 w-8 items-center justify-center rounded-full', style.iconContainer)}>
          <Icon icon={style.icon} size={16} className={style.iconColor} />
        </View>
        <View className="flex-1 gap-0.5">
          <AppText variant="title-md">{module.label}</AppText>
          {module.status === 'coming-soon' && (
            <AppText variant="body-sm" tone="muted">
              Bientôt disponible
            </AppText>
          )}
        </View>
      </View>
      {module.status === 'in-progress' && <Icon icon={ChevronRight} className="text-primary" />}
    </>
  );

  const { targetLessonId } = module;
  if (targetLessonId === null) {
    return (
      <View
        accessible
        accessibilityLabel={module.accessibilityLabel}
        accessibilityState={{ disabled: true }}
        className={rowClass}
      >
        {content}
      </View>
    );
  }

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={module.accessibilityLabel}
      accessibilityHint={module.accessibilityHint}
      onPress={() => onOpenLesson(targetLessonId)}
      className={rowClass}
    >
      {content}
    </PressableScale>
  );
}

export function ModuleList({ modules, onOpenLesson }: ModuleListProps) {
  return (
    <View className="gap-3">
      <AppText variant="headline-sm" accessibilityRole="header">
        Mon parcours conversationnel
      </AppText>
      <View className="gap-2">
        {modules.map((module) => (
          <ModuleRow key={module.id} module={module} onOpenLesson={onOpenLesson} />
        ))}
      </View>
    </View>
  );
}
