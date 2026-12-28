import type {
  ActiveTimerState,
  BlockedAttempt,
  FocusProfile,
  InstalledApp,
  PermissionState,
  ScheduledSession,
  StudyCoreStore,
  StudySession,
  Subject,
} from '../types';

export const MOTIVATION_QUOTES: string[] = [
  'Stay with the problem a little longer than your impulse to switch away.',
  'Consistency beats intensity. One uninterrupted block builds real momentum.',
  'This app will still be there when your session ends.',
  'Deep focus is a skill you strengthen every time you choose not to check.',
  'Protect this window of attention. Your future self gets the result.',
  'Quiet notifications, clear head, steady progress.',
];

export const INSTALLED_APPS: InstalledApp[] = [
  {
    packageName: 'com.studycore.app',
    label: 'StudyCore',
    category: 'Essential',
    protectedEssential: true,
    defaultAllowedInDeepWork: true,
  },
  {
    packageName: 'com.android.dialer',
    label: 'Phone',
    category: 'Essential',
    protectedEssential: true,
    defaultAllowedInDeepWork: true,
  },
  {
    packageName: 'com.android.deskclock',
    label: 'Clock',
    category: 'Essential',
    protectedEssential: true,
    defaultAllowedInDeepWork: true,
  },
  {
    packageName: 'com.android.calculator2',
    label: 'Calculator',
    category: 'Essential',
    protectedEssential: true,
    defaultAllowedInDeepWork: true,
  },
  {
    packageName: 'com.android.calendar',
    label: 'Calendar',
    category: 'Essential',
    protectedEssential: true,
    defaultAllowedInDeepWork: true,
  },
  {
    packageName: 'org.khanacademy.android',
    label: 'Khan Academy',
    category: 'Education',
    protectedEssential: false,
    defaultAllowedInDeepWork: true,
  },
  {
    packageName: 'com.ichi2.anki',
    label: 'AnkiDroid',
    category: 'Education',
    protectedEssential: false,
    defaultAllowedInDeepWork: true,
  },
  {
    packageName: 'com.amazon.kindle',
    label: 'Kindle Reader',
    category: 'Education',
    protectedEssential: false,
    defaultAllowedInDeepWork: false,
  },
  {
    packageName: 'notion.id',
    label: 'Notion',
    category: 'Education',
    protectedEssential: false,
    defaultAllowedInDeepWork: true,
  },
  {
    packageName: 'com.whatsapp',
    label: 'WhatsApp',
    category: 'Communication',
    protectedEssential: false,
    defaultAllowedInDeepWork: false,
  },
  {
    packageName: 'com.google.android.gm',
    label: 'Gmail',
    category: 'Communication',
    protectedEssential: false,
    defaultAllowedInDeepWork: false,
  },
  {
    packageName: 'com.discord',
    label: 'Discord',
    category: 'Social',
    protectedEssential: false,
    defaultAllowedInDeepWork: false,
  },
  {
    packageName: 'com.instagram.android',
    label: 'Instagram',
    category: 'Social',
    protectedEssential: false,
    defaultAllowedInDeepWork: false,
  },
  {
    packageName: 'com.zhiliaoapp.musically',
    label: 'TikTok',
    category: 'Entertainment',
    protectedEssential: false,
    defaultAllowedInDeepWork: false,
  },
  {
    packageName: 'com.google.android.youtube',
    label: 'YouTube',
    category: 'Entertainment',
    protectedEssential: false,
    defaultAllowedInDeepWork: false,
  },
  {
    packageName: 'com.reddit.frontpage',
    label: 'Reddit',
    category: 'Social',
    protectedEssential: false,
    defaultAllowedInDeepWork: false,
  },
];

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'subj-math',
    name: 'Mathematics',
    iconKey: 'calculator',
    colorHex: '#5B8CFF',
    dailyGoalMinutes: 60,
    createdAt: Date.now() - 86400000 * 35,
  },
  {
    id: 'subj-science',
    name: 'Science',
    iconKey: 'flask',
    colorHex: '#8B6CFF',
    dailyGoalMinutes: 45,
    createdAt: Date.now() - 86400000 * 35,
  },
  {
    id: 'subj-english',
    name: 'English',
    iconKey: 'book',
    colorHex: '#38BDF8',
    dailyGoalMinutes: 35,
    createdAt: Date.now() - 86400000 * 32,
  },
  {
    id: 'subj-social',
    name: 'Social Studies',
    iconKey: 'globe',
    colorHex: '#34D399',
    dailyGoalMinutes: 30,
    createdAt: Date.now() - 86400000 * 30,
  },
  {
    id: 'subj-cs',
    name: 'Computer Science',
    iconKey: 'code',
    colorHex: '#A78BFA',
    dailyGoalMinutes: 60,
    createdAt: Date.now() - 86400000 * 28,
  },
  {
    id: 'subj-other',
    name: 'Other',
    iconKey: 'layers',
    colorHex: '#94A3B8',
    dailyGoalMinutes: 20,
    createdAt: Date.now() - 86400000 * 25,
  },
];

const ESSENTIAL_PACKAGES = [
  'com.studycore.app',
  'com.android.dialer',
  'com.android.deskclock',
  'com.android.calculator2',
  'com.android.calendar',
];

export const INITIAL_PROFILES: FocusProfile[] = [
  {
    id: 'prof-deep-work',
    name: 'Deep Work',
    mode: 'DEEP_WORK',
    description: 'Strict app restrictions allowing only essential tools and core study apps.',
    strictModeEnabled: true,
    requireExitConfirmation: true,
    muteDistractions: true,
    allowedPackages: [
      ...ESSENTIAL_PACKAGES,
      'org.khanacademy.android',
      'com.ichi2.anki',
      'notion.id',
    ],
  },
  {
    id: 'prof-normal-study',
    name: 'Normal Study',
    mode: 'NORMAL_STUDY',
    description: 'Moderate restrictions permitting selected communication and educational apps.',
    strictModeEnabled: true,
    requireExitConfirmation: false,
    muteDistractions: false,
    allowedPackages: [
      ...ESSENTIAL_PACKAGES,
      'org.khanacademy.android',
      'com.ichi2.anki',
      'notion.id',
      'com.amazon.kindle',
      'com.whatsapp',
      'com.google.android.gm',
    ],
  },
  {
    id: 'prof-reading',
    name: 'Reading',
    mode: 'READING',
    description: 'Keeps reading and flashcard apps accessible while blocking social and video feeds.',
    strictModeEnabled: true,
    requireExitConfirmation: true,
    muteDistractions: true,
    allowedPackages: [
      ...ESSENTIAL_PACKAGES,
      'com.amazon.kindle',
      'com.ichi2.anki',
      'notion.id',
    ],
  },
  {
    id: 'prof-custom',
    name: 'Custom',
    mode: 'CUSTOM',
    description: 'Fully user-configured whitelist for labs, exams, or project sprints.',
    strictModeEnabled: false,
    requireExitConfirmation: false,
    muteDistractions: false,
    allowedPackages: [
      ...ESSENTIAL_PACKAGES,
      'org.khanacademy.android',
      'com.google.android.youtube',
      'notion.id',
    ],
  },
];

function buildSeededSessions(): { sessions: StudySession[]; blockedAttempts: BlockedAttempt[] } {
  const now = Date.now();
  const dayMs = 86400000;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayBase = startOfToday.getTime();

  const patterns: Array<{
    daysAgo: number;
    hour: number;
    subjectId: string;
    profileId: string;
    timerType: StudySession['timerType'];
    strictFocus: boolean;
    minutes: number;
    breakMin: number;
    cycles: number;
    status: StudySession['status'];
    blockedAttempts: number;
    blockedSec: number;
    blockedPkg?: string;
    blockedLabel?: string;
  }> = [
    // Today
    { daysAgo: 0, hour: 9, subjectId: 'subj-math', profileId: 'prof-deep-work', timerType: 'POMODORO', strictFocus: true, minutes: 50, breakMin: 10, cycles: 1, status: 'COMPLETED', blockedAttempts: 2, blockedSec: 18, blockedPkg: 'com.instagram.android', blockedLabel: 'Instagram' },
    { daysAgo: 0, hour: 11, subjectId: 'subj-cs', profileId: 'prof-deep-work', timerType: 'COUNTDOWN', strictFocus: true, minutes: 45, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 1, blockedSec: 9, blockedPkg: 'com.google.android.youtube', blockedLabel: 'YouTube' },
    // Recent week
    { daysAgo: 1, hour: 14, subjectId: 'subj-science', profileId: 'prof-deep-work', timerType: 'POMODORO', strictFocus: true, minutes: 100, breakMin: 20, cycles: 2, status: 'COMPLETED', blockedAttempts: 3, blockedSec: 27, blockedPkg: 'com.zhiliaoapp.musically', blockedLabel: 'TikTok' },
    { daysAgo: 1, hour: 19, subjectId: 'subj-english', profileId: 'prof-reading', timerType: 'COUNTDOWN', strictFocus: true, minutes: 40, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 2, hour: 10, subjectId: 'subj-cs', profileId: 'prof-deep-work', timerType: 'POMODORO', strictFocus: true, minutes: 150, breakMin: 30, cycles: 3, status: 'COMPLETED', blockedAttempts: 1, blockedSec: 12, blockedPkg: 'com.discord', blockedLabel: 'Discord' },
    { daysAgo: 2, hour: 16, subjectId: 'subj-social', profileId: 'prof-normal-study', timerType: 'STOPWATCH', strictFocus: false, minutes: 35, breakMin: 0, cycles: 1, status: 'INTERRUPTED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 3, hour: 9, subjectId: 'subj-math', profileId: 'prof-deep-work', timerType: 'COUNTDOWN', strictFocus: true, minutes: 60, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 2, blockedSec: 21, blockedPkg: 'com.instagram.android', blockedLabel: 'Instagram' },
    { daysAgo: 3, hour: 15, subjectId: 'subj-science', profileId: 'prof-deep-work', timerType: 'POMODORO', strictFocus: true, minutes: 50, breakMin: 10, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 4, hour: 18, subjectId: 'subj-english', profileId: 'prof-reading', timerType: 'COUNTDOWN', strictFocus: true, minutes: 45, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 1, blockedSec: 8, blockedPkg: 'com.reddit.frontpage', blockedLabel: 'Reddit' },
    { daysAgo: 4, hour: 20, subjectId: 'subj-other', profileId: 'prof-normal-study', timerType: 'STOPWATCH', strictFocus: false, minutes: 28, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 5, hour: 11, subjectId: 'subj-cs', profileId: 'prof-deep-work', timerType: 'POMODORO', strictFocus: true, minutes: 100, breakMin: 20, cycles: 2, status: 'COMPLETED', blockedAttempts: 2, blockedSec: 15, blockedPkg: 'com.google.android.youtube', blockedLabel: 'YouTube' },
    { daysAgo: 5, hour: 14, subjectId: 'subj-math', profileId: 'prof-deep-work', timerType: 'COUNTDOWN', strictFocus: true, minutes: 32, breakMin: 0, cycles: 1, status: 'INTERRUPTED', blockedAttempts: 2, blockedSec: 34, blockedPkg: 'com.zhiliaoapp.musically', blockedLabel: 'TikTok' },
    { daysAgo: 6, hour: 10, subjectId: 'subj-social', profileId: 'prof-reading', timerType: 'COUNTDOWN', strictFocus: true, minutes: 55, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    // Prior weeks for rich 28-day heatmap & monthly trend
    { daysAgo: 8, hour: 13, subjectId: 'subj-math', profileId: 'prof-deep-work', timerType: 'POMODORO', strictFocus: true, minutes: 100, breakMin: 20, cycles: 2, status: 'COMPLETED', blockedAttempts: 1, blockedSec: 10, blockedPkg: 'com.instagram.android', blockedLabel: 'Instagram' },
    { daysAgo: 9, hour: 15, subjectId: 'subj-science', profileId: 'prof-deep-work', timerType: 'COUNTDOWN', strictFocus: true, minutes: 70, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 10, hour: 17, subjectId: 'subj-cs', profileId: 'prof-deep-work', timerType: 'POMODORO', strictFocus: true, minutes: 95, breakMin: 15, cycles: 2, status: 'COMPLETED', blockedAttempts: 1, blockedSec: 11, blockedPkg: 'com.discord', blockedLabel: 'Discord' },
    { daysAgo: 11, hour: 10, subjectId: 'subj-english', profileId: 'prof-reading', timerType: 'COUNTDOWN', strictFocus: true, minutes: 50, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 12, hour: 14, subjectId: 'subj-math', profileId: 'prof-deep-work', timerType: 'COUNTDOWN', strictFocus: true, minutes: 60, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 14, hour: 9, subjectId: 'subj-social', profileId: 'prof-normal-study', timerType: 'COUNTDOWN', strictFocus: false, minutes: 45, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 15, hour: 16, subjectId: 'subj-cs', profileId: 'prof-deep-work', timerType: 'POMODORO', strictFocus: true, minutes: 120, breakMin: 20, cycles: 2, status: 'COMPLETED', blockedAttempts: 2, blockedSec: 19, blockedPkg: 'com.google.android.youtube', blockedLabel: 'YouTube' },
    { daysAgo: 16, hour: 11, subjectId: 'subj-science', profileId: 'prof-deep-work', timerType: 'COUNTDOWN', strictFocus: true, minutes: 65, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 18, hour: 19, subjectId: 'subj-english', profileId: 'prof-reading', timerType: 'COUNTDOWN', strictFocus: true, minutes: 40, breakMin: 0, cycles: 1, status: 'INTERRUPTED', blockedAttempts: 1, blockedSec: 14, blockedPkg: 'com.instagram.android', blockedLabel: 'Instagram' },
    { daysAgo: 20, hour: 10, subjectId: 'subj-math', profileId: 'prof-deep-work', timerType: 'POMODORO', strictFocus: true, minutes: 100, breakMin: 20, cycles: 2, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 22, hour: 15, subjectId: 'subj-cs', profileId: 'prof-deep-work', timerType: 'COUNTDOWN', strictFocus: true, minutes: 85, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 1, blockedSec: 7, blockedPkg: 'com.reddit.frontpage', blockedLabel: 'Reddit' },
    { daysAgo: 24, hour: 13, subjectId: 'subj-science', profileId: 'prof-normal-study', timerType: 'COUNTDOWN', strictFocus: false, minutes: 50, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
    { daysAgo: 26, hour: 10, subjectId: 'subj-social', profileId: 'prof-reading', timerType: 'COUNTDOWN', strictFocus: true, minutes: 45, breakMin: 0, cycles: 1, status: 'COMPLETED', blockedAttempts: 0, blockedSec: 0 },
  ];

  const sessions: StudySession[] = [];
  const blockedAttempts: BlockedAttempt[] = [];

  patterns.forEach((p, idx) => {
    const startEpoch = todayBase - p.daysAgo * dayMs + p.hour * 3600000;
    const clampedStart = startEpoch > now - 3600000 ? now - (p.minutes + 15) * 60000 : startEpoch;
    const endEpoch = clampedStart + (p.minutes + p.breakMin) * 60000;
    const id = `sess-seed-${idx + 1}`;
    sessions.push({
      id,
      subjectId: p.subjectId,
      profileId: p.profileId,
      timerType: p.timerType,
      strictFocus: p.strictFocus,
      plannedDurationSec: (p.status === 'INTERRUPTED' ? p.minutes + 15 : p.minutes) * 60,
      actualDurationSec: p.minutes * 60,
      breakDurationSec: p.breakMin * 60,
      completedCycles: p.cycles,
      targetCycles: p.status === 'INTERRUPTED' ? p.cycles + 1 : p.cycles,
      status: p.status,
      blockedAppTimeSec: p.blockedSec,
      blockedAttempts: p.blockedAttempts,
      startedAtEpoch: clampedStart,
      endedAtEpoch: endEpoch,
    });

    if (p.blockedAttempts > 0 && p.blockedPkg && p.blockedLabel) {
      blockedAttempts.push({
        id: `blk-seed-${idx + 1}`,
        sessionId: id,
        packageName: p.blockedPkg,
        appLabel: p.blockedLabel,
        timestamp: clampedStart + Math.floor(p.minutes * 30000),
        durationSec: p.blockedSec,
      });
    }
  });

  sessions.sort((a, b) => b.startedAtEpoch - a.startedAtEpoch);
  return { sessions, blockedAttempts };
}

export const INITIAL_SCHEDULED: ScheduledSession[] = [
  {
    id: 'sched-1',
    subjectId: 'subj-math',
    profileId: 'prof-deep-work',
    startHour: 8,
    startMinute: 30,
    durationMin: 50,
    daysLabel: 'Mon – Fri',
    enabled: true,
  },
  {
    id: 'sched-2',
    subjectId: 'subj-cs',
    profileId: 'prof-deep-work',
    startHour: 16,
    startMinute: 0,
    durationMin: 50,
    daysLabel: 'Mon, Wed, Fri',
    enabled: true,
  },
  {
    id: 'sched-3',
    subjectId: 'subj-english',
    profileId: 'prof-reading',
    startHour: 20,
    startMinute: 15,
    durationMin: 35,
    daysLabel: 'Daily',
    enabled: false,
  },
];

export const DEFAULT_PERMISSIONS: PermissionState = {
  usageAccess: true,
  accessibilityService: true,
  notifications: true,
  overlayPermission: false,
  deviceAdmin: false,
  deviceOwner: false,
};

export const DEFAULT_ACTIVE_TIMER: ActiveTimerState = {
  activeSessionId: null,
  isRunning: false,
  isPaused: false,
  isBreakPhase: false,
  subjectId: 'subj-math',
  profileId: 'prof-deep-work',
  timerType: 'POMODORO',
  strictFocus: true,
  studyDurationSec: 50 * 60,
  breakDurationSec: 10 * 60,
  targetCycles: 4,
  currentCycle: 1,
  segmentStartedAtMs: null,
  accumulatedMs: 0,
  sessionStartedAtEpoch: null,
  loggedBreakSec: 0,
  sessionBlockedAttempts: 0,
  sessionBlockedAppTimeSec: 0,
  interceptedPackage: null,
  interceptedAtMs: null,
  soundEnabled: true,
  vibrationEnabled: true,
  countdownNotifications: true,
};

export function createInitialStore(): StudyCoreStore {
  const { sessions, blockedAttempts } = buildSeededSessions();
  return {
    subjects: INITIAL_SUBJECTS,
    profiles: INITIAL_PROFILES,
    sessions,
    blockedAttempts,
    scheduledSessions: INITIAL_SCHEDULED,
    permissions: DEFAULT_PERMISSIONS,
    dailyTargetMinutes: 180,
    activeTimer: DEFAULT_ACTIVE_TIMER,
  };
}
