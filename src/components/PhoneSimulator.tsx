import { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  FlaskConical,
  Globe,
  Home,
  Layers,
  Lock,
  Pause,
  Phone,
  Play,
  Plus,
  Search,
  Settings,
  Shield,
  SkipForward,
  Trash2,
} from 'lucide-react';
import { INSTALLED_APPS, MOTIVATION_QUOTES } from '../data/seedData';
import type {
  ActiveTimerState,
  FocusProfile,
  PermissionState,
  PhoneRoute,
  PhoneTab,
  StudyCoreStore,
  Subject,
  SubjectIconKey,
  TimerType,
} from '../types';
import {
  CircularRing,
  MonthlyTrendChart,
  StreakCalendar,
  SubjectComparisonBars,
  WeeklyBarChart,
} from './AnalyticsCharts';

interface PhoneSimulatorProps {
  store: StudyCoreStore;
  route: PhoneRoute;
  onNavigate: (route: PhoneRoute) => void;
  elapsedSec: number;
  remainingSec: number;
  onStartSession: (config: {
    subjectId: string;
    profileId: string;
    timerType: TimerType;
    strictFocus: boolean;
    studyDurationSec: number;
    breakDurationSec: number;
    targetCycles: number;
  }) => void;
  onPauseResume: () => void;
  onSkipPhase: () => void;
  onEndSession: (completed: boolean) => void;
  onReturnFromRestriction: () => void;
  onCreateSubject: (subject: Omit<Subject, 'id' | 'createdAt'>) => void;
  onDeleteSubject: (id: string) => void;
  onUpdateProfile: (profile: FocusProfile) => void;
  onTogglePermission: (key: keyof PermissionState) => void;
  onToggleSchedule: (id: string) => void;
  onUpdateDailyTarget: (minutes: number) => void;
  onUpdateTimerPreference: (
    key: 'soundEnabled' | 'vibrationEnabled' | 'countdownNotifications',
    val: boolean
  ) => void;
}

function SubjectIcon({ iconKey, className }: { iconKey: SubjectIconKey; className?: string }) {
  switch (iconKey) {
    case 'calculator':
      return <Calculator className={className} aria-hidden="true" />;
    case 'flask':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
    default:
      return <Layers className={className} aria-hidden="true" />;
  }
}

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const min = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(min)}:${pad(sec)}` : `${pad(min)}:${pad(sec)}`;
}

function formatDurationShort(totalSeconds: number): string {
  const min = Math.floor(Math.max(0, totalSeconds) / 60);
  const h = Math.floor(min / 60);
  const r = min % 60;
  return h > 0 ? `${h}h ${r}m` : `${min}m`;
}

function computeStreakDays(sessions: StudyCoreStore['sessions']): number {
  const startOfDay = (daysAgo: number) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - daysAgo);
    return d.getTime();
  };
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const from = startOfDay(i);
    const to = from + 86400000;
    const studied = sessions.some(
      (s) => s.startedAtEpoch >= from && s.startedAtEpoch < to && s.actualDurationSec >= 60
    );
    if (studied) streak++;
    else if (i > 0) break;
  }
  return streak;
}

export function PhoneSimulator({
  store,
  route,
  onNavigate,
  elapsedSec,
  remainingSec,
  onStartSession,
  onPauseResume,
  onSkipPhase,
  onEndSession,
  onReturnFromRestriction,
  onCreateSubject,
  onDeleteSubject,
  onUpdateProfile,
  onTogglePermission,
  onToggleSchedule,
  onUpdateDailyTarget,
  onUpdateTimerPreference,
}: PhoneSimulatorProps) {
  const [showStartSheet, setShowStartSheet] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [emergencyNotice, setEmergencyNotice] = useState(false);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectGoal, setNewSubjectGoal] = useState(45);
  const [newSubjectIcon, setNewSubjectIcon] = useState<SubjectIconKey>('book');
  const [newSubjectColor, setNewSubjectColor] = useState('#5B8CFF');
  const [appSearch, setAppSearch] = useState('');

  // Draft timer configuration for the Start Session sheet
  const [draftSubjectId, setDraftSubjectId] = useState(store.subjects[0]?.id || 'subj-math');
  const [draftProfileId, setDraftProfileId] = useState(store.profiles[0]?.id || 'prof-deep-work');
  const [draftTimerType, setDraftTimerType] = useState<TimerType>('POMODORO');
  const [draftStrict, setDraftStrict] = useState(true);
  const [draftStudyMin, setDraftStudyMin] = useState(50);
  const [draftBreakMin, setDraftBreakMin] = useState(10);
  const [draftCycles, setDraftCycles] = useState(4);

  const todayStats = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const todayStart = start.getTime();
    const todaySec = store.sessions
      .filter((s) => s.startedAtEpoch >= todayStart)
      .reduce((sum, s) => sum + s.actualDurationSec, 0);
    const completed = store.sessions.filter((s) => s.status === 'COMPLETED').length;
    const rate = store.sessions.length
      ? Math.round((completed / store.sessions.length) * 100)
      : 0;
    const avgMin = store.sessions.length
      ? Math.round(
          store.sessions.reduce((sum, s) => sum + s.actualDurationSec, 0) /
            store.sessions.length /
            60
        )
      : 0;
    const totalBlockedSec = store.sessions.reduce((sum, s) => sum + s.blockedAppTimeSec, 0);
    const totalBlockedAttempts = store.sessions.reduce((sum, s) => sum + s.blockedAttempts, 0);
    return {
      todaySec,
      streak: computeStreakDays(store.sessions),
      completionRate: rate,
      completed,
      interrupted: store.sessions.length - completed,
      avgMin,
      totalBlockedSec,
      totalBlockedAttempts,
    };
  }, [store.sessions]);

  const weeklyChartData = useMemo(() => {
    const labels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const daysAgo = 6 - i;
      const d = new Date(today.getTime() - daysAgo * 86400000);
      const from = d.getTime();
      const to = from + 86400000;
      const minutes = store.sessions
        .filter((s) => s.startedAtEpoch >= from && s.startedAtEpoch < to)
        .reduce((sum, s) => sum + Math.round(s.actualDurationSec / 60), 0);
      return {
        label: labels[d.getDay()],
        minutes,
        isToday: daysAgo === 0,
      };
    });
  }, [store.sessions]);

  const activeTimer: ActiveTimerState = store.activeTimer;
  const activeSubject =
    store.subjects.find((s) => s.id === activeTimer.subjectId) || store.subjects[0];
  const activeProfile =
    store.profiles.find((p) => p.id === activeTimer.profileId) || store.profiles[0];

  const isTabRoute = route.name === 'tab';
  const currentTab: PhoneTab = route.name === 'tab' ? route.tab : 'home';
  const showBottomNav = isTabRoute;

  const isFocusSurface = route.name === 'focus' || route.name === 'restriction';

  const handleOpenStartSheet = (preset?: {
    subjectId?: string;
    timerType?: TimerType;
    studyMin?: number;
    breakMin?: number;
    cycles?: number;
    strict?: boolean;
  }) => {
    if (preset?.subjectId) setDraftSubjectId(preset.subjectId);
    if (preset?.timerType) setDraftTimerType(preset.timerType);
    if (preset?.studyMin !== undefined) setDraftStudyMin(preset.studyMin);
    if (preset?.breakMin !== undefined) setDraftBreakMin(preset.breakMin);
    if (preset?.cycles !== undefined) setDraftCycles(preset.cycles);
    if (preset?.strict !== undefined) setDraftStrict(preset.strict);
    setShowStartSheet(true);
  };

  const handleConfirmEndSession = () => {
    if (activeProfile.requireExitConfirmation) {
      setShowExitConfirm(true);
    } else {
      onEndSession(false);
    }
  };

  const handleCreateSubjectSubmit = () => {
    const trimmed = newSubjectName.trim();
    if (!trimmed) return;
    onCreateSubject({
      name: trimmed,
      dailyGoalMinutes: Math.max(10, Math.min(360, newSubjectGoal)),
      iconKey: newSubjectIcon,
      colorHex: newSubjectColor,
    });
    setNewSubjectName('');
    setShowAddSubject(false);
  };

  const targetSec = store.dailyTargetMinutes * 60;
  const dailyProgress = targetSec > 0 ? Math.min(1, todayStats.todaySec / targetSec) : 0;

  return (
    <div className="mx-auto w-full max-w-[392px]">
      {/* Android Device Frame */}
      <div
        className={`relative flex h-[760px] flex-col overflow-hidden rounded-[36px] border border-[#2C3344] shadow-2xl shadow-black/60 ${
          isFocusSurface ? 'bg-[#090B10]' : 'bg-[#0D0F14]'
        }`}
      >
        {/* Minimal Android Status Bar */}
        <div className="flex h-9 shrink-0 items-center justify-between px-6 pt-1 text-[11px] font-medium text-[#949FB5]">
          <span className="font-mono tabular-nums">09:41</span>
          <div className="flex items-center gap-2 text-[10px]">
            <span>{activeTimer.isRunning && activeTimer.strictFocus ? 'Strict' : '5G'}</span>
            <span className="font-mono tabular-nums">92%</span>
          </div>
        </div>

        {/* Active Session Mini-Bar when user browses tabs during an active timer */}
        {activeTimer.isRunning && isTabRoute && (
          <button
            type="button"
            onClick={() => onNavigate({ name: 'focus' })}
            className="mx-4 mt-1 flex items-center justify-between rounded-xl border border-[#8B6CFF]/40 bg-[#8B6CFF]/10 px-3.5 py-2 text-left text-xs transition-colors hover:bg-[#8B6CFF]/20"
          >
            <div className="min-w-0 truncate">
              <span className="font-semibold text-[#E6E9F0]">
                {activeTimer.isBreakPhase ? 'Break' : activeSubject?.name}
              </span>
              <span className="ml-1.5 text-[#949FB5]">
                {activeTimer.strictFocus ? '· Strict Focus' : '· Normal'}
              </span>
            </div>
            <span className="font-mono font-semibold tabular-nums text-[#E6E9F0]">
              {activeTimer.timerType === 'STOPWATCH'
                ? formatClock(elapsedSec)
                : formatClock(remainingSec)}
            </span>
          </button>
        )}

        {/* Screen Content */}
        <div className="subtle-scroll flex-1 overflow-y-auto px-4 pb-6 pt-3">
          {/* ---------------- HOME TAB ---------------- */}
          {route.name === 'tab' && route.tab === 'home' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-[#E6E9F0]">
                    StudyCore
                  </h1>
                  <p className="text-xs text-[#949FB5]">
                    {todayStats.streak} day streak · Target {store.dailyTargetMinutes}m
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'permissions' })}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#242A38] bg-[#141821] px-2.5 text-xs font-medium text-[#949FB5] transition-colors hover:text-[#E6E9F0]"
                >
                  <Shield className="h-3.5 w-3.5 text-[#5B8CFF]" aria-hidden="true" />
                  <span>Privacy</span>
                </button>
              </div>

              {/* Daily Target Hero Card */}
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                <div className="min-w-0">
                  <div className="text-xs text-[#949FB5]">Today’s focus</div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#E6E9F0]">
                    {formatDurationShort(todayStats.todaySec)}
                  </div>
                  <div className="mt-1 text-xs text-[#667188]">
                    {Math.round(dailyProgress * 100)}% of daily target
                  </div>
                  <div className="mt-2.5 text-[11px] text-[#949FB5]">
                    {todayStats.completionRate}% completion · {todayStats.totalBlockedAttempts} blocked
                  </div>
                </div>
                <CircularRing progress={dailyProgress} size={86} strokeWidth={8} color="#5B8CFF">
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#E6E9F0]">
                    {Math.round(dailyProgress * 100)}%
                  </span>
                </CircularRing>
              </div>

              {/* Prominent Start Studying CTA */}
              <button
                type="button"
                onClick={() =>
                  activeTimer.isRunning
                    ? onNavigate({ name: 'focus' })
                    : handleOpenStartSheet()
                }
                className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#5B8CFF] px-5 py-3.5 text-sm font-semibold text-[#0B0E14] transition-transform active:scale-[0.98] hover:bg-[#76A0FF]"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>
                  {activeTimer.isRunning ? 'Return to Active Session' : 'Start Studying'}
                </span>
              </button>

              {/* Quick Timer Presets */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onStartSession({
                      subjectId: store.subjects[0]?.id || 'subj-math',
                      profileId: 'prof-deep-work',
                      timerType: 'POMODORO',
                      strictFocus: true,
                      studyDurationSec: 50 * 60,
                      breakDurationSec: 10 * 60,
                      targetCycles: 4,
                    })
                  }
                  className="rounded-xl border border-[#242A38] bg-[#141821] px-2.5 py-2.5 text-left transition-colors hover:border-[#8B6CFF]/60"
                >
                  <div className="font-mono text-xs font-semibold tabular-nums text-[#E6E9F0]">
                    50 / 10
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#8B6CFF]">Strict × 4</div>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartSession({
                      subjectId: store.subjects[1]?.id || 'subj-science',
                      profileId: 'prof-normal-study',
                      timerType: 'COUNTDOWN',
                      strictFocus: false,
                      studyDurationSec: 25 * 60,
                      breakDurationSec: 5 * 60,
                      targetCycles: 1,
                    })
                  }
                  className="rounded-xl border border-[#242A38] bg-[#141821] px-2.5 py-2.5 text-left transition-colors hover:border-[#5B8CFF]/60"
                >
                  <div className="font-mono text-xs font-semibold tabular-nums text-[#E6E9F0]">
                    25 min
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#949FB5]">Quick focus</div>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartSession({
                      subjectId: store.subjects[4]?.id || 'subj-cs',
                      profileId: 'prof-normal-study',
                      timerType: 'STOPWATCH',
                      strictFocus: false,
                      studyDurationSec: 60 * 60,
                      breakDurationSec: 0,
                      targetCycles: 1,
                    })
                  }
                  className="rounded-xl border border-[#242A38] bg-[#141821] px-2.5 py-2.5 text-left transition-colors hover:border-[#5B8CFF]/60"
                >
                  <div className="font-mono text-xs font-semibold tabular-nums text-[#E6E9F0]">
                    Open
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#949FB5]">Stopwatch</div>
                </button>
              </div>

              {/* Weekly Snapshot */}
              <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#E6E9F0]">Weekly progress</span>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'tab', tab: 'statistics' })}
                    className="text-[11px] font-medium text-[#5B8CFF]"
                  >
                    Details
                  </button>
                </div>
                <WeeklyBarChart data={weeklyChartData} height={92} />
              </div>

              {/* Recent Sessions */}
              <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                <h2 className="text-xs font-semibold text-[#E6E9F0]">Recent sessions</h2>
                <div className="mt-2 divide-y divide-[#242A38]">
                  {store.sessions.slice(0, 4).map((sess) => {
                    const subj = store.subjects.find((s) => s.id === sess.subjectId);
                    return (
                      <div
                        key={sess.id}
                        className="flex items-center justify-between gap-2 py-2.5 first:pt-1 last:pb-0"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-[#E6E9F0]">
                            {subj?.name || 'Study'}
                          </div>
                          <div className="text-[11px] text-[#667188]">
                            {sess.strictFocus ? 'Strict' : 'Normal'} ·{' '}
                            <span
                              className={
                                sess.status === 'COMPLETED'
                                  ? 'text-[#10B981]'
                                  : 'text-[#F59E0B]'
                              }
                            >
                              {sess.status === 'COMPLETED' ? 'Completed' : 'Interrupted'}
                            </span>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#E6E9F0]">
                          {formatDurationShort(sess.actualDurationSec)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- STATISTICS TAB ---------------- */}
          {route.name === 'tab' && route.tab === 'statistics' && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-[#E6E9F0]">
                  Statistics
                </h1>
                <p className="text-xs text-[#949FB5]">
                  All analytics computed offline from local SQLite records.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[#242A38] bg-[#141821] p-3.5">
                  <div className="text-[11px] text-[#667188]">Completion rate</div>
                  <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#E6E9F0]">
                    {todayStats.completionRate}%
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#949FB5]">
                    {todayStats.completed} done · {todayStats.interrupted} stopped
                  </div>
                </div>
                <div className="rounded-xl border border-[#242A38] bg-[#141821] p-3.5">
                  <div className="text-[11px] text-[#667188]">Average session</div>
                  <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#E6E9F0]">
                    {todayStats.avgMin}m
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#949FB5]">
                    {todayStats.totalBlockedSec}s blocked app time
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                <div className="mb-3 text-xs font-semibold text-[#E6E9F0]">
                  Weekly study duration
                </div>
                <WeeklyBarChart data={weeklyChartData} height={110} />
              </div>

              <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                <div className="mb-2 text-xs font-semibold text-[#E6E9F0]">
                  Monthly trend (4 weeks)
                </div>
                <MonthlyTrendChart sessions={store.sessions} />
              </div>

              <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#E6E9F0]">
                    Study streak calendar
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[#949FB5]">
                    {todayStats.streak}d streak
                  </span>
                </div>
                <StreakCalendar sessions={store.sessions} />
              </div>

              <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                <div className="mb-3 text-xs font-semibold text-[#E6E9F0]">
                  Subject comparison
                </div>
                <SubjectComparisonBars subjects={store.subjects} sessions={store.sessions} />
              </div>
            </div>
          )}

          {/* ---------------- SUBJECTS TAB ---------------- */}
          {route.name === 'tab' && route.tab === 'subjects' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-[#E6E9F0]">
                    Subjects
                  </h1>
                  <p className="text-xs text-[#949FB5]">
                    {store.subjects.length} subjects configured
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddSubject((prev) => !prev)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#5B8CFF] px-3 text-xs font-semibold text-[#0B0E14]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>

              {showAddSubject && (
                <div className="space-y-3 rounded-2xl border border-[#323A4D] bg-[#141821] p-4">
                  <input
                    type="text"
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    placeholder="Subject name (e.g. Biology)"
                    className="w-full rounded-lg border border-[#242A38] bg-[#0D0F14] px-3 py-2 text-xs text-[#E6E9F0] placeholder-[#667188]"
                  />
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label className="text-[#949FB5]" htmlFor="goal-min">
                      Daily goal (min)
                    </label>
                    <input
                      id="goal-min"
                      type="number"
                      min={10}
                      max={360}
                      value={newSubjectGoal}
                      onChange={(e) => setNewSubjectGoal(Number(e.target.value))}
                      className="w-20 rounded-lg border border-[#242A38] bg-[#0D0F14] px-2.5 py-1.5 text-right font-mono text-xs text-[#E6E9F0]"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    {(['calculator', 'flask', 'book', 'globe', 'code', 'layers'] as SubjectIconKey[]).map(
                      (icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setNewSubjectIcon(icon)}
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                            newSubjectIcon === icon
                              ? 'border-[#5B8CFF] bg-[#5B8CFF]/15 text-[#5B8CFF]'
                              : 'border-[#242A38] text-[#667188]'
                          }`}
                        >
                          <SubjectIcon iconKey={icon} className="h-4 w-4" />
                        </button>
                      )
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {['#5B8CFF', '#8B6CFF', '#38BDF8', '#34D399', '#F59E0B'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewSubjectColor(c)}
                        aria-label={`Select color ${c}`}
                        className={`h-6 w-6 rounded-full border-2 ${
                          newSubjectColor === c ? 'border-white' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCreateSubjectSubmit}
                      className="flex-1 rounded-lg bg-[#5B8CFF] py-2 text-xs font-semibold text-[#0B0E14]"
                    >
                      Save Subject
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddSubject(false)}
                      className="rounded-lg border border-[#242A38] px-3 py-2 text-xs text-[#949FB5]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {store.subjects.map((subject) => {
                  const totalSec = store.sessions
                    .filter((s) => s.subjectId === subject.id)
                    .reduce((sum, s) => sum + s.actualDurationSec, 0);
                  const sessionCount = store.sessions.filter(
                    (s) => s.subjectId === subject.id
                  ).length;
                  return (
                    <button
                      key={subject.id}
                      type="button"
                      onClick={() =>
                        onNavigate({ name: 'subjectDetail', subjectId: subject.id })
                      }
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#242A38] bg-[#141821] p-3.5 text-left transition-colors hover:border-[#323A4D]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: `${subject.colorHex}20`,
                            color: subject.colorHex,
                          }}
                        >
                          <SubjectIcon iconKey={subject.iconKey} className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#E6E9F0]">
                            {subject.name}
                          </div>
                          <div className="text-[11px] text-[#667188]">
                            {formatDurationShort(totalSec)} · {sessionCount} sessions ·{' '}
                            {subject.dailyGoalMinutes}m goal
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#667188]" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------- SUBJECT DETAIL ---------------- */}
          {route.name === 'subjectDetail' && (() => {
            const subject = store.subjects.find((s) => s.id === route.subjectId);
            if (!subject) return null;
            const list = store.sessions.filter((s) => s.subjectId === subject.id);
            const totalSec = list.reduce((sum, s) => sum + s.actualDurationSec, 0);
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'tab', tab: 'subjects' })}
                    className="inline-flex min-h-[40px] items-center gap-1 text-xs font-medium text-[#949FB5]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Subjects</span>
                  </button>
                  {store.subjects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteSubject(subject.id);
                        onNavigate({ name: 'tab', tab: 'subjects' });
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1 text-xs text-[#EF4444]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                  <h2 className="text-xl font-bold text-[#E6E9F0]">{subject.name}</h2>
                  <p className="mt-1 font-mono text-xs tabular-nums text-[#949FB5]">
                    {formatDurationShort(totalSec)} total · {subject.dailyGoalMinutes}m daily goal
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenStartSheet({ subjectId: subject.id });
                    }}
                    className="mt-4 w-full rounded-xl bg-[#5B8CFF] py-2.5 text-xs font-semibold text-[#0B0E14]"
                  >
                    Study {subject.name}
                  </button>
                </div>

                <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                  <h3 className="text-xs font-semibold text-[#E6E9F0]">
                    Session history ({list.length})
                  </h3>
                  <div className="mt-2 divide-y divide-[#242A38]">
                    {list.length === 0 ? (
                      <p className="py-4 text-xs text-[#667188]">
                        No sessions recorded yet for this subject.
                      </p>
                    ) : (
                      list.map((s) => (
                        <div key={s.id} className="flex items-center justify-between py-2.5 text-xs">
                          <div>
                            <div className="text-[#E6E9F0]">
                              {s.timerType} · {s.strictFocus ? 'Strict' : 'Normal'}
                            </div>
                            <div className="text-[11px] text-[#667188]">{s.status}</div>
                          </div>
                          <span className="font-mono font-semibold tabular-nums text-[#E6E9F0]">
                            {formatDurationShort(s.actualDurationSec)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ---------------- SETTINGS TAB ---------------- */}
          {route.name === 'tab' && route.tab === 'settings' && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-[#E6E9F0]">
                  Settings
                </h1>
                <p className="text-xs text-[#949FB5]">
                  Focus profiles, schedules, timer preferences, and privacy.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate({ name: 'permissions' })}
                className="flex w-full items-center justify-between rounded-2xl border border-[#242A38] bg-[#141821] p-4 text-left transition-colors hover:border-[#5B8CFF]/60"
              >
                <div>
                  <div className="text-sm font-semibold text-[#E6E9F0]">
                    Permissions & Privacy
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#949FB5]">
                    Usage Access, Accessibility, optional Lock Task Mode
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#667188]" aria-hidden="true" />
              </button>

              <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                <h2 className="text-xs font-semibold text-[#E6E9F0]">Focus profiles</h2>
                <div className="mt-2.5 space-y-2">
                  {store.profiles.map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() =>
                        onNavigate({ name: 'profileEditor', profileId: profile.id })
                      }
                      className="flex w-full items-center justify-between rounded-xl border border-[#242A38] bg-[#1A1F2B] px-3 py-2.5 text-left transition-colors hover:border-[#323A4D]"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#E6E9F0]">
                          {profile.name}
                        </div>
                        <div className="text-[11px] text-[#667188]">
                          {profile.strictModeEnabled ? 'Strict restrictions' : 'Normal mode'} ·{' '}
                          {profile.allowedPackages.length} allowed
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#667188]" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                <h2 className="text-xs font-semibold text-[#E6E9F0]">
                  Scheduled study sessions
                </h2>
                <div className="mt-2 divide-y divide-[#242A38]">
                  {store.scheduledSessions.map((sch) => {
                    const subj = store.subjects.find((s) => s.id === sch.subjectId);
                    const timeStr = `${String(sch.startHour).padStart(2, '0')}:${String(
                      sch.startMinute
                    ).padStart(2, '0')}`;
                    return (
                      <div key={sch.id} className="flex items-center justify-between py-2.5">
                        <div>
                          <div className="text-xs font-medium text-[#E6E9F0]">
                            <span className="font-mono tabular-nums">{timeStr}</span> ·{' '}
                            {subj?.name || 'Study'}
                          </div>
                          <div className="text-[11px] text-[#667188]">
                            {sch.daysLabel} · {sch.durationMin}m
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={sch.enabled}
                          onClick={() => onToggleSchedule(sch.id)}
                          className={`relative h-5 w-10 rounded-full transition-colors ${
                            sch.enabled ? 'bg-[#5B8CFF]' : 'bg-[#262C3B]'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                              sch.enabled ? 'left-[22px]' : 'left-0.5'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#242A38] bg-[#141821] p-4 space-y-3">
                <h2 className="text-xs font-semibold text-[#E6E9F0]">Timer preferences</h2>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#949FB5]">Daily target (minutes)</span>
                  <input
                    type="number"
                    min={15}
                    max={600}
                    step={15}
                    value={store.dailyTargetMinutes}
                    onChange={(e) =>
                      onUpdateDailyTarget(Math.max(15, Number(e.target.value) || 60))
                    }
                    className="w-20 rounded-lg border border-[#242A38] bg-[#0D0F14] px-2 py-1 text-right font-mono text-xs text-[#E6E9F0]"
                  />
                </div>
                {(
                  [
                    ['soundEnabled', 'Completion sound'],
                    ['vibrationEnabled', 'Vibration alerts'],
                    ['countdownNotifications', 'Ongoing countdown notification'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between text-xs">
                    <span className="text-[#949FB5]">{label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={store.activeTimer[key]}
                      onClick={() => onUpdateTimerPreference(key, !store.activeTimer[key])}
                      className={`relative h-5 w-10 rounded-full transition-colors ${
                        store.activeTimer[key] ? 'bg-[#5B8CFF]' : 'bg-[#262C3B]'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                          store.activeTimer[key] ? 'left-[22px]' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---------------- PROFILE EDITOR & WHITELIST ---------------- */}
          {route.name === 'profileEditor' && (() => {
            const profile = store.profiles.find((p) => p.id === route.profileId);
            if (!profile) return null;
            const filteredApps = INSTALLED_APPS.filter(
              (a) =>
                a.label.toLowerCase().includes(appSearch.trim().toLowerCase()) ||
                a.category.toLowerCase().includes(appSearch.trim().toLowerCase())
            );
            const togglePkg = (pkg: string) => {
              const has = profile.allowedPackages.includes(pkg);
              const next = has
                ? profile.allowedPackages.filter((p) => p !== pkg)
                : [...profile.allowedPackages, pkg];
              onUpdateProfile({ ...profile, allowedPackages: next });
            };
            return (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'tab', tab: 'settings' })}
                  className="inline-flex min-h-[40px] items-center gap-1 text-xs font-medium text-[#949FB5]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Settings</span>
                </button>

                <div>
                  <h2 className="text-lg font-bold text-[#E6E9F0]">{profile.name}</h2>
                  <p className="text-xs text-[#949FB5]">{profile.description}</p>
                </div>

                <div className="space-y-2.5 rounded-2xl border border-[#242A38] bg-[#141821] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#E6E9F0]">Enable Strict Focus restrictions</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={profile.strictModeEnabled}
                      onClick={() =>
                        onUpdateProfile({
                          ...profile,
                          strictModeEnabled: !profile.strictModeEnabled,
                        })
                      }
                      className={`relative h-5 w-10 rounded-full transition-colors ${
                        profile.strictModeEnabled ? 'bg-[#8B6CFF]' : 'bg-[#262C3B]'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                          profile.strictModeEnabled ? 'left-[22px]' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#E6E9F0]">Confirm before ending session</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={profile.requireExitConfirmation}
                      onClick={() =>
                        onUpdateProfile({
                          ...profile,
                          requireExitConfirmation: !profile.requireExitConfirmation,
                        })
                      }
                      className={`relative h-5 w-10 rounded-full transition-colors ${
                        profile.requireExitConfirmation ? 'bg-[#5B8CFF]' : 'bg-[#262C3B]'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                          profile.requireExitConfirmation ? 'left-[22px]' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#667188]" aria-hidden="true" />
                    <input
                      type="text"
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      placeholder="Filter installed apps..."
                      className="w-full rounded-xl border border-[#242A38] bg-[#141821] py-2 pl-8 pr-3 text-xs text-[#E6E9F0] placeholder-[#667188]"
                    />
                  </div>

                  <div className="divide-y divide-[#242A38] rounded-2xl border border-[#242A38] bg-[#141821]">
                    {filteredApps.map((app) => {
                      const allowed =
                        app.protectedEssential ||
                        profile.allowedPackages.includes(app.packageName);
                      return (
                        <div
                          key={app.packageName}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium text-[#E6E9F0]">
                              {app.label}
                            </div>
                            <div className="truncate text-[10px] text-[#667188]">
                              {app.category} ·{' '}
                              {app.protectedEssential
                                ? 'Protected essential'
                                : allowed
                                ? 'Allowed'
                                : 'Blocked'}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={app.protectedEssential}
                            onClick={() => togglePkg(app.packageName)}
                            className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              app.protectedEssential
                                ? 'bg-[#1A1F2B] text-[#667188]'
                                : allowed
                                ? 'bg-[#10B981]/15 text-[#10B981]'
                                : 'bg-[#EF4444]/15 text-[#EF4444]'
                            }`}
                          >
                            {app.protectedEssential ? 'Locked On' : allowed ? 'Allow' : 'Block'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ---------------- PERMISSIONS ONBOARDING ---------------- */}
          {route.name === 'permissions' && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'tab', tab: 'settings' })}
                className="inline-flex min-h-[40px] items-center gap-1 text-xs font-medium text-[#949FB5]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </button>

              <div>
                <h2 className="text-lg font-bold text-[#E6E9F0]">Permissions & Privacy</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#949FB5]">
                  Every permission is optional and explained before opening Android settings. Data stays strictly local in SQLite.
                </p>
              </div>

              {(
                [
                  {
                    key: 'usageAccess',
                    title: 'Usage Access',
                    body: 'Uses UsageStatsManager to measure time in distracting apps during Strict Focus.',
                    fallback: 'Fallback: Study timer runs accurately without app-usage logs.',
                  },
                  {
                    key: 'accessibilityService',
                    title: 'Accessibility Service',
                    body: 'Detects blocked foreground packages only. canRetrieveWindowContent is explicitly false.',
                    fallback: 'Fallback: UsageStats polling reminders instead of instant lock screen.',
                  },
                  {
                    key: 'notifications',
                    title: 'Notifications',
                    body: 'Displays ongoing timer countdown and break completion alerts.',
                    fallback: 'Fallback: Timer keeps ticking accurately inside the app.',
                  },
                  {
                    key: 'overlayPermission',
                    title: 'Overlay Permission (Optional)',
                    body: 'Helps OEM skins present RestrictionActivity reliably.',
                    fallback: 'Fallback: Standard full-screen Activity launch.',
                  },
                  {
                    key: 'deviceAdmin',
                    title: 'Device Administrator',
                    body: 'Standard Device Admin alone cannot block apps on Android.',
                    fallback: 'Required only as receiver metadata for optional managed mode.',
                  },
                  {
                    key: 'deviceOwner',
                    title: 'Device Owner (Lock Task)',
                    body: 'Legitimate ADB provisioning enables native startLockTask() on dedicated devices.',
                    fallback: 'Not required for standard student use.',
                  },
                ] as const
              ).map((item) => {
                const granted = store.permissions[item.key];
                return (
                  <div
                    key={item.key}
                    className="rounded-2xl border border-[#242A38] bg-[#141821] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#E6E9F0]">
                        {item.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => onTogglePermission(item.key)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                          granted
                            ? 'bg-[#10B981]/15 text-[#10B981]'
                            : 'bg-[#1A1F2B] text-[#949FB5]'
                        }`}
                      >
                        {granted ? 'Granted' : 'Enable'}
                      </button>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#949FB5]">
                      {item.body}
                    </p>
                    <p className="mt-1 text-[10px] text-[#667188]">{item.fallback}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* ---------------- ACTIVE FOCUS MODE SCREEN ---------------- */}
          {route.name === 'focus' && (() => {
            const phaseTotal = activeTimer.isBreakPhase
              ? activeTimer.breakDurationSec
              : activeTimer.studyDurationSec;
            const ringProgress =
              activeTimer.timerType === 'STOPWATCH'
                ? (elapsedSec % 3600) / 3600
                : phaseTotal > 0
                ? Math.min(1, elapsedSec / phaseTotal)
                : 0;
            const accent = activeTimer.strictFocus ? '#8B6CFF' : '#5B8CFF';

            return (
              <div className="flex h-full flex-col items-center justify-between py-4">
                <div className="w-full text-center">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'tab', tab: 'home' })}
                    className="mb-3 inline-flex items-center gap-1 text-[11px] text-[#667188] hover:text-[#949FB5]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Minimize (keeps running)</span>
                  </button>
                  <div
                    className="text-xs font-medium"
                    style={{ color: accent }}
                  >
                    {activeTimer.strictFocus ? 'Strict Focus Mode' : 'Normal Mode'} ·{' '}
                    {activeProfile.name}
                  </div>
                  <h2 className="mt-1 text-2xl font-bold text-[#E6E9F0]">
                    {activeSubject?.name || 'Study Session'}
                  </h2>
                  <p className="mt-1 text-xs text-[#949FB5]">
                    {activeTimer.isBreakPhase ? 'Break Phase' : 'Study Block'} · Cycle{' '}
                    {activeTimer.currentCycle} of {activeTimer.targetCycles}
                  </p>
                </div>

                <div className="my-4 flex flex-col items-center">
                  <CircularRing
                    progress={ringProgress}
                    size={224}
                    strokeWidth={11}
                    color={accent}
                    trackColor="#181C26"
                  >
                    <span className="font-mono text-4xl font-bold tabular-nums text-[#E6E9F0]">
                      {activeTimer.timerType === 'STOPWATCH'
                        ? formatClock(elapsedSec)
                        : formatClock(remainingSec)}
                    </span>
                    <span className="mt-1.5 text-xs text-[#667188]">
                      {activeTimer.isPaused
                        ? 'Paused'
                        : activeTimer.isBreakPhase
                        ? 'Take a breather'
                        : activeTimer.timerType === 'STOPWATCH'
                        ? 'Elapsed time'
                        : 'Remaining'}
                    </span>
                  </CircularRing>

                  <div className="mt-5 text-center text-xs text-[#949FB5]">
                    {activeTimer.sessionBlockedAttempts} distractions intercepted ·{' '}
                    {activeTimer.sessionBlockedAppTimeSec}s blocked
                  </div>
                  {activeTimer.strictFocus && store.permissions.deviceOwner && (
                    <div className="mt-1 text-[11px] text-[#8B6CFF]">
                      Lock Task Mode pinning active
                    </div>
                  )}
                </div>

                <div className="w-full space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={onPauseResume}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#5B8CFF] text-sm font-semibold text-[#0B0E14]"
                    >
                      {activeTimer.isPaused ? (
                        <>
                          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                          <span>Resume</span>
                        </>
                      ) : (
                        <>
                          <Pause className="h-4 w-4" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onSkipPhase}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#242A38] bg-[#141821] text-sm font-medium text-[#E6E9F0]"
                    >
                      <SkipForward className="h-4 w-4" aria-hidden="true" />
                      <span>{activeTimer.isBreakPhase ? 'Next Study' : 'Break'}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirmEndSession}
                    className="min-h-[44px] w-full rounded-xl border border-[#242A38] bg-transparent text-xs font-medium text-[#EF4444] transition-colors hover:bg-[#EF4444]/10"
                  >
                    End Session
                  </button>
                </div>
              </div>
            );
          })()}

          {/* ---------------- FULL-SCREEN RESTRICTION OVERLAY ---------------- */}
          {route.name === 'restriction' && (() => {
            const blockedApp = INSTALLED_APPS.find(
              (a) => a.packageName === route.packageName
            );
            const quote =
              MOTIVATION_QUOTES[
                activeTimer.sessionBlockedAttempts % MOTIVATION_QUOTES.length
              ];
            const pct =
              activeTimer.studyDurationSec > 0
                ? Math.min(100, Math.round((elapsedSec / activeTimer.studyDurationSec) * 100))
                : 0;

            return (
              <div className="flex h-full flex-col items-center justify-between py-6 text-center">
                <div className="flex flex-col items-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#8B6CFF]/40 bg-[#8B6CFF]/10 text-[#8B6CFF]">
                    <Lock className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-xl font-bold text-[#E6E9F0]">
                    {blockedApp?.label || 'App'} is restricted
                  </h2>
                  <p className="mt-1 text-xs text-[#949FB5]">
                    {activeSubject?.name} · Strict Focus Mode
                  </p>
                </div>

                <div className="w-full px-2">
                  <div className="font-mono text-5xl font-bold tabular-nums text-[#E6E9F0]">
                    {formatClock(remainingSec)}
                  </div>
                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#181C26]">
                    <div
                      className="h-full rounded-full bg-[#8B6CFF]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-[#667188]">
                    {pct}% complete · Intercept #{activeTimer.sessionBlockedAttempts}
                  </p>
                  <p className="mt-6 text-sm leading-relaxed text-[#949FB5]">
                    “{quote}”
                  </p>
                </div>

                <div className="w-full space-y-2.5">
                  <button
                    type="button"
                    onClick={onReturnFromRestriction}
                    className="min-h-[50px] w-full rounded-xl bg-[#8B6CFF] text-sm font-semibold text-white transition-colors hover:bg-[#9D82FF]"
                  >
                    Return to Study
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setEmergencyNotice(true)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#242A38] bg-[#141821] text-xs font-medium text-[#E6E9F0]"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Emergency Dialer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowExitConfirm(true)}
                      className="min-h-[44px] rounded-xl border border-[#242A38] bg-[#141821] text-xs font-medium text-[#EF4444]"
                    >
                      End Session
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Bottom Navigation (4 tabs) */}
        {showBottomNav && (
          <nav
            aria-label="Phone navigation"
            className="grid h-16 shrink-0 grid-cols-4 border-t border-[#242A38] bg-[#141821]"
          >
            {(
              [
                { id: 'home', label: 'Home', Icon: Home },
                { id: 'statistics', label: 'Statistics', Icon: BarChart3 },
                { id: 'subjects', label: 'Subjects', Icon: BookOpen },
                { id: 'settings', label: 'Settings', Icon: Settings },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = currentTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate({ name: 'tab', tab: id })}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
                    active ? 'text-[#5B8CFF]' : 'text-[#667188] hover:text-[#949FB5]'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="text-[10px] font-medium">{label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Start Session Configurator Bottom Sheet */}
        {showStartSheet && (
          <div className="absolute inset-0 z-20 flex flex-col justify-end bg-black/70 backdrop-blur-xs">
            <div className="space-y-4 rounded-t-3xl border-t border-[#2C3344] bg-[#141821] p-5">
              <div className="mx-auto h-1 w-10 rounded-full bg-[#323A4D]" />
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#E6E9F0]">Configure Session</h3>
                <button
                  type="button"
                  onClick={() => setShowStartSheet(false)}
                  className="text-xs text-[#949FB5]"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#0D0F14] p-1">
                {(['POMODORO', 'COUNTDOWN', 'STOPWATCH'] as TimerType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDraftTimerType(t)}
                    className={`rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                      draftTimerType === t
                        ? 'bg-[#1A1F2B] text-[#E6E9F0]'
                        : 'text-[#667188]'
                    }`}
                  >
                    {t === 'POMODORO' ? 'Pomodoro' : t === 'COUNTDOWN' ? 'Countdown' : 'Stopwatch'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="text-[#949FB5]">Subject</span>
                  <select
                    value={draftSubjectId}
                    onChange={(e) => setDraftSubjectId(e.target.value)}
                    className="w-full rounded-lg border border-[#242A38] bg-[#0D0F14] px-2.5 py-2 text-xs text-[#E6E9F0]"
                  >
                    {store.subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[#949FB5]">Focus profile</span>
                  <select
                    value={draftProfileId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setDraftProfileId(nextId);
                      const found = store.profiles.find((p) => p.id === nextId);
                      if (found) setDraftStrict(found.strictModeEnabled);
                    }}
                    className="w-full rounded-lg border border-[#242A38] bg-[#0D0F14] px-2.5 py-2 text-xs text-[#E6E9F0]"
                  >
                    {store.profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {draftTimerType !== 'STOPWATCH' && (
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="text-[#949FB5]">Study (m)</span>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={draftStudyMin}
                      onChange={(e) => setDraftStudyMin(Math.max(1, Number(e.target.value) || 25))}
                      className="w-full rounded-lg border border-[#242A38] bg-[#0D0F14] px-2.5 py-1.5 font-mono text-xs text-[#E6E9F0]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#949FB5]">Break (m)</span>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={draftBreakMin}
                      onChange={(e) => setDraftBreakMin(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-[#242A38] bg-[#0D0F14] px-2.5 py-1.5 font-mono text-xs text-[#E6E9F0]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#949FB5]">Cycles</span>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={draftCycles}
                      onChange={(e) => setDraftCycles(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-lg border border-[#242A38] bg-[#0D0F14] px-2.5 py-1.5 font-mono text-xs text-[#E6E9F0]"
                    />
                  </label>
                </div>
              )}

              <div className="flex items-center justify-between rounded-xl border border-[#242A38] bg-[#0D0F14] px-3.5 py-2.5 text-xs">
                <div>
                  <div className="font-medium text-[#E6E9F0]">Strict Focus Mode</div>
                  <div className="text-[11px] text-[#667188]">
                    Blocks non-whitelisted apps during study phase
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftStrict}
                  onClick={() => setDraftStrict((v) => !v)}
                  className={`relative h-5 w-10 rounded-full transition-colors ${
                    draftStrict ? 'bg-[#8B6CFF]' : 'bg-[#262C3B]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                      draftStrict ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowStartSheet(false);
                  onStartSession({
                    subjectId: draftSubjectId,
                    profileId: draftProfileId,
                    timerType: draftTimerType,
                    strictFocus: draftStrict,
                    studyDurationSec: draftStudyMin * 60,
                    breakDurationSec: draftTimerType === 'POMODORO' ? draftBreakMin * 60 : 0,
                    targetCycles: draftTimerType === 'POMODORO' ? draftCycles : 1,
                  });
                }}
                className={`min-h-[48px] w-full rounded-xl text-sm font-semibold ${
                  draftStrict ? 'bg-[#8B6CFF] text-white' : 'bg-[#5B8CFF] text-[#0B0E14]'
                }`}
              >
                {draftStrict ? 'Start Strict Focus Session' : 'Start Normal Session'}
              </button>
            </div>
          </div>
        )}

        {/* Confirmation Dialog before Ending Session */}
        {showExitConfirm && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-5">
            <div className="w-full rounded-2xl border border-[#2C3344] bg-[#141821] p-5">
              <h3 className="text-base font-bold text-[#E6E9F0]">
                End focus session early?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#949FB5]">
                Elapsed time ({formatClock(elapsedSec)}) will be saved as an interrupted session in your local history.
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="flex-1 rounded-xl border border-[#242A38] py-2.5 text-xs font-medium text-[#E6E9F0]"
                >
                  Keep Studying
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowExitConfirm(false);
                    onEndSession(false);
                  }}
                  className="flex-1 rounded-xl bg-[#EF4444] py-2.5 text-xs font-semibold text-white"
                >
                  End Session
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Emergency Dialer Notice (non-blocking) */}
        {emergencyNotice && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-5">
            <div className="w-full rounded-2xl border border-[#2C3344] bg-[#141821] p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#E6E9F0]">
                <Clock className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                <span>Emergency access preserved</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#949FB5]">
                On Android, StudyCore fires <code className="font-mono text-[#E6E9F0]">Intent.ACTION_DIAL</code> and never blocks Phone, Emergency Dialer, Clock, Calculator, Calendar, or Settings recovery.
              </p>
              <button
                type="button"
                onClick={() => setEmergencyNotice(false)}
                className="mt-4 w-full rounded-xl bg-[#5B8CFF] py-2.5 text-xs font-semibold text-[#0B0E14]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
