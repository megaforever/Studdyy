export type WorkbenchView = 'simulator' | 'explorer' | 'guide';

export type BuildTarget = 'codeonthego' | 'zerostudio';

export type PhoneTab = 'home' | 'statistics' | 'subjects' | 'settings';

export type PhoneRoute =
  | { name: 'tab'; tab: PhoneTab }
  | { name: 'focus' }
  | { name: 'restriction'; packageName: string }
  | { name: 'permissions' }
  | { name: 'profileEditor'; profileId: string }
  | { name: 'subjectDetail'; subjectId: string };

export type TimerType = 'COUNTDOWN' | 'STOPWATCH' | 'POMODORO';

export type FocusModeType = 'DEEP_WORK' | 'NORMAL_STUDY' | 'READING' | 'CUSTOM';

export type AppCategory =
  | 'Essential'
  | 'Education'
  | 'Communication'
  | 'Social'
  | 'Entertainment';

export type SubjectIconKey =
  | 'calculator'
  | 'flask'
  | 'book'
  | 'globe'
  | 'code'
  | 'layers';

export interface Subject {
  id: string;
  name: string;
  iconKey: SubjectIconKey;
  colorHex: string;
  dailyGoalMinutes: number;
  createdAt: number;
}

export interface InstalledApp {
  packageName: string;
  label: string;
  category: AppCategory;
  protectedEssential: boolean;
  defaultAllowedInDeepWork: boolean;
}

export interface FocusProfile {
  id: string;
  name: string;
  mode: FocusModeType;
  description: string;
  strictModeEnabled: boolean;
  requireExitConfirmation: boolean;
  muteDistractions: boolean;
  allowedPackages: string[];
}

export type SessionStatus = 'COMPLETED' | 'INTERRUPTED';

export interface StudySession {
  id: string;
  subjectId: string;
  profileId: string;
  timerType: TimerType;
  strictFocus: boolean;
  plannedDurationSec: number;
  actualDurationSec: number;
  breakDurationSec: number;
  completedCycles: number;
  targetCycles: number;
  status: SessionStatus;
  blockedAppTimeSec: number;
  blockedAttempts: number;
  startedAtEpoch: number;
  endedAtEpoch: number;
}

export interface BlockedAttempt {
  id: string;
  sessionId: string;
  packageName: string;
  appLabel: string;
  timestamp: number;
  durationSec: number;
}

export interface ScheduledSession {
  id: string;
  subjectId: string;
  profileId: string;
  startHour: number;
  startMinute: number;
  durationMin: number;
  daysLabel: string;
  enabled: boolean;
}

export interface PermissionState {
  usageAccess: boolean;
  accessibilityService: boolean;
  notifications: boolean;
  overlayPermission: boolean;
  deviceAdmin: boolean;
  deviceOwner: boolean;
}

export interface ActiveTimerState {
  activeSessionId: string | null;
  isRunning: boolean;
  isPaused: boolean;
  isBreakPhase: boolean;
  subjectId: string;
  profileId: string;
  timerType: TimerType;
  strictFocus: boolean;
  studyDurationSec: number;
  breakDurationSec: number;
  targetCycles: number;
  currentCycle: number;
  /** Timestamp (Date.now()) when current running segment started */
  segmentStartedAtMs: number | null;
  /** Accumulated active milliseconds prior to current running segment */
  accumulatedMs: number;
  /** Original session start wall-clock timestamp */
  sessionStartedAtEpoch: number | null;
  /** Total break seconds logged in current session */
  loggedBreakSec: number;
  /** Blocked attempt count in current session */
  sessionBlockedAttempts: number;
  /** Accumulated observable blocked app seconds in current session */
  sessionBlockedAppTimeSec: number;
  /** Currently intercepted package if RestrictionActivity is open */
  interceptedPackage: string | null;
  /** Timestamp when simulated blocked app was opened */
  interceptedAtMs: number | null;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  countdownNotifications: boolean;
}

export interface StudyCoreStore {
  subjects: Subject[];
  profiles: FocusProfile[];
  sessions: StudySession[];
  blockedAttempts: BlockedAttempt[];
  scheduledSessions: ScheduledSession[];
  permissions: PermissionState;
  dailyTargetMinutes: number;
  activeTimer: ActiveTimerState;
}

export interface AndroidFileEntry {
  path: string;
  language: 'java' | 'xml' | 'gradle' | 'properties' | 'toml' | 'markdown' | 'text';
  category:
    | 'Gradle & Build'
    | 'Manifest & Config'
    | 'Java Source'
    | 'XML Layouts'
    | 'Resources & Drawables'
    | 'Documentation';
  description: string;
  content: string;
}
