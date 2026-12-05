import { z } from 'zod';

import { Accent, CefrLevel } from './common';

export const LearningGoal = z.enum(['work', 'travel', 'both']);
export type LearningGoal = z.infer<typeof LearningGoal>;

export const CorrectionLevel = z.enum(['gentle', 'standard', 'strict']);
export type CorrectionLevel = z.infer<typeof CorrectionLevel>;

/** Single-row profile. No onboarding in V1: DEFAULT_PROFILE is used. */
export const UserProfile = z.object({
  /** Empty ⇒ the home header shows "Bonjour !". */
  displayName: z.string(),
  level: CefrLevel,
  goal: LearningGoal,
  weeklyGoal: z.object({
    /** A day is ticked when it counts for the streak. */
    sessionsPerWeek: z.number().int().min(1).max(7),
  }),
  /** Read-only in V1 (DESIGN.md §8.17). */
  preferences: z.object({
    /** Maya's voice and default accent. A lesson's own accent takes precedence for its content. */
    accent: Accent,
    speechRate: z.number().min(0.5).max(1.5),
    correctionLevel: CorrectionLevel,
    offlineVoice: z.boolean(),
  }),
});
export type UserProfile = z.infer<typeof UserProfile>;

export type UserProfilePatch = {
  displayName?: string;
  level?: UserProfile['level'];
  goal?: UserProfile['goal'];
  weeklyGoal?: Partial<UserProfile['weeklyGoal']>;
  preferences?: Partial<UserProfile['preferences']>;
};

export const DEFAULT_PROFILE: UserProfile = {
  displayName: '',
  level: 'A2',
  goal: 'both',
  weeklyGoal: { sessionsPerWeek: 5 },
  preferences: {
    accent: 'en-US',
    speechRate: 1,
    correctionLevel: 'standard',
    offlineVoice: true,
  },
};
