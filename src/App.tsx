import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  downloadAndroidProjectZip,
  getAllAndroidProjectFiles,
  getProjectStats,
} from './android/projectBuilder';
import { BuildGuideView } from './components/BuildGuideView';
import { PhoneSimulator } from './components/PhoneSimulator';
import { ProjectExplorer } from './components/ProjectExplorer';
import { SimulatorHarness } from './components/SimulatorHarness';
import { TopBar } from './components/TopBar';
import { createInitialStore, DEFAULT_ACTIVE_TIMER } from './data/seedData';
import type {
  BuildTarget,
  FocusProfile,
  InstalledApp,
  PermissionState,
  PhoneRoute,
  StudyCoreStore,
  StudySession,
  Subject,
  TimerType,
  WorkbenchView,
} from './types';

const STORAGE_KEY = 'studycore_simulator_store_v1';

function loadStore(): StudyCoreStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialStore();
    const parsed = JSON.parse(raw) as StudyCoreStore;
    if (!parsed || !Array.isArray(parsed.subjects) || !Array.isArray(parsed.profiles)) {
      return createInitialStore();
    }
    return parsed;
  } catch {
    return createInitialStore();
  }
}

export default function App() {
  const [store, setStore] = useState<StudyCoreStore>(loadStore);
  const [activeView, setActiveView] = useState<WorkbenchView>('simulator');
  const [buildTarget, setBuildTarget] = useState<BuildTarget>('codeonthego');
  const [phoneRoute, setPhoneRoute] = useState<PhoneRoute>(() => {
    const initial = loadStore();
    return initial.activeTimer.isRunning
      ? { name: 'focus' }
      : { name: 'tab', tab: 'home' };
  });
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [lastLaunchFeedback, setLastLaunchFeedback] = useState<{
    app: string;
    allowed: boolean;
    reason: string;
  } | null>(null);

  const androidFiles = useMemo(
    () => getAllAndroidProjectFiles(buildTarget),
    [buildTarget]
  );
  const projectStats = useMemo(() => getProjectStats(androidFiles), [androidFiles]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  // Persist to localStorage mirroring SQLite + SharedPreferences
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Storage quota exceeded or disabled; continue in memory
    }
  }, [store]);

  // 1s tick while timer is active
  useEffect(() => {
    if (!store.activeTimer.isRunning || store.activeTimer.isPaused) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [store.activeTimer.isRunning, store.activeTimer.isPaused]);

  const elapsedSec = useMemo(() => {
    const t = store.activeTimer;
    if (!t.isRunning) return 0;
    const extra =
      !t.isPaused && t.segmentStartedAtMs ? Math.max(0, nowMs - t.segmentStartedAtMs) : 0;
    return Math.floor((t.accumulatedMs + extra) / 1000);
  }, [store.activeTimer, nowMs]);

  const remainingSec = useMemo(() => {
    const t = store.activeTimer;
    if (t.timerType === 'STOPWATCH') return elapsedSec;
    const phaseLen = t.isBreakPhase ? t.breakDurationSec : t.studyDurationSec;
    return Math.max(0, phaseLen - elapsedSec);
  }, [store.activeTimer, elapsedSec]);

  const activeProfile: FocusProfile = useMemo(() => {
    return (
      store.profiles.find((p) => p.id === store.activeTimer.profileId) ||
      store.profiles[0]
    );
  }, [store.profiles, store.activeTimer.profileId]);

  const finishSession = useCallback(
    (completed: boolean) => {
      setStore((prev) => {
        const t = prev.activeTimer;
        if (!t.isRunning) return prev;
        const extra =
          !t.isPaused && t.segmentStartedAtMs
            ? Math.max(0, Date.now() - t.segmentStartedAtMs)
            : 0;
        const phaseElapsedSec = Math.floor((t.accumulatedMs + extra) / 1000);
        const totalStudySec = t.isBreakPhase
          ? t.studyDurationSec * Math.max(1, t.currentCycle)
          : phaseElapsedSec + t.studyDurationSec * Math.max(0, t.currentCycle - 1);

        const nextSessions: StudySession[] =
          totalStudySec >= 10
            ? [
                {
                  id: `sess-${Date.now()}`,
                  subjectId: t.subjectId,
                  profileId: t.profileId,
                  timerType: t.timerType,
                  strictFocus: t.strictFocus,
                  plannedDurationSec: t.studyDurationSec * Math.max(1, t.targetCycles),
                  actualDurationSec: totalStudySec,
                  breakDurationSec: t.loggedBreakSec,
                  completedCycles: t.currentCycle,
                  targetCycles: t.targetCycles,
                  status: completed ? 'COMPLETED' : 'INTERRUPTED',
                  blockedAppTimeSec: t.sessionBlockedAppTimeSec,
                  blockedAttempts: t.sessionBlockedAttempts,
                  startedAtEpoch: t.sessionStartedAtEpoch || Date.now() - totalStudySec * 1000,
                  endedAtEpoch: Date.now(),
                },
                ...prev.sessions,
              ]
            : prev.sessions;

        return {
          ...prev,
          sessions: nextSessions,
          activeTimer: {
            ...DEFAULT_ACTIVE_TIMER,
            soundEnabled: t.soundEnabled,
            vibrationEnabled: t.vibrationEnabled,
            countdownNotifications: t.countdownNotifications,
            subjectId: t.subjectId,
            profileId: t.profileId,
          },
        };
      });
      setPhoneRoute({ name: 'tab', tab: 'home' });
      showToast(completed ? 'Session completed and saved locally.' : 'Session saved as interrupted.');
    },
    [showToast]
  );

  const advancePhase = useCallback(() => {
    const t = store.activeTimer;
    if (!t.isRunning) return;
    if (t.isBreakPhase) {
      const nextCycle = t.currentCycle + 1;
      if (nextCycle > t.targetCycles) {
        finishSession(true);
        return;
      }
      setStore((prev) => ({
        ...prev,
        activeTimer: {
          ...prev.activeTimer,
          isBreakPhase: false,
          currentCycle: nextCycle,
          loggedBreakSec: prev.activeTimer.loggedBreakSec + prev.activeTimer.breakDurationSec,
          accumulatedMs: 0,
          segmentStartedAtMs: Date.now(),
          isPaused: false,
        },
      }));
      setPhoneRoute({ name: 'focus' });
      showToast(`Starting study cycle ${nextCycle} of ${t.targetCycles}.`);
    } else if (t.timerType === 'POMODORO' && t.breakDurationSec > 0) {
      setStore((prev) => ({
        ...prev,
        activeTimer: {
          ...prev.activeTimer,
          isBreakPhase: true,
          accumulatedMs: 0,
          segmentStartedAtMs: Date.now(),
          isPaused: false,
        },
      }));
      setPhoneRoute({ name: 'focus' });
      showToast('Break phase started. Apps temporarily unrestricted.');
    } else {
      finishSession(true);
    }
  }, [store.activeTimer, finishSession, showToast]);

  // Auto-advance when countdown hits zero
  useEffect(() => {
    const t = store.activeTimer;
    if (!t.isRunning || t.isPaused || t.timerType === 'STOPWATCH') return;
    if (remainingSec <= 0) {
      advancePhase();
    }
  }, [store.activeTimer, remainingSec, advancePhase]);

  const handleStartSession = useCallback(
    (config: {
      subjectId: string;
      profileId: string;
      timerType: TimerType;
      strictFocus: boolean;
      studyDurationSec: number;
      breakDurationSec: number;
      targetCycles: number;
    }) => {
      const now = Date.now();
      setNowMs(now);
      setLastLaunchFeedback(null);
      setStore((prev) => ({
        ...prev,
        activeTimer: {
          ...prev.activeTimer,
          activeSessionId: `live-${now}`,
          isRunning: true,
          isPaused: false,
          isBreakPhase: false,
          subjectId: config.subjectId,
          profileId: config.profileId,
          timerType: config.timerType,
          strictFocus: config.strictFocus,
          studyDurationSec: config.studyDurationSec,
          breakDurationSec: config.breakDurationSec,
          targetCycles: config.targetCycles,
          currentCycle: 1,
          segmentStartedAtMs: now,
          accumulatedMs: 0,
          sessionStartedAtEpoch: now,
          loggedBreakSec: 0,
          sessionBlockedAttempts: 0,
          sessionBlockedAppTimeSec: 0,
          interceptedPackage: null,
          interceptedAtMs: null,
        },
      }));
      setPhoneRoute({ name: 'focus' });
    },
    []
  );

  const handlePauseResume = useCallback(() => {
    const now = Date.now();
    setNowMs(now);
    setStore((prev) => {
      const t = prev.activeTimer;
      if (!t.isRunning) return prev;
      if (t.isPaused) {
        return {
          ...prev,
          activeTimer: {
            ...t,
            isPaused: false,
            segmentStartedAtMs: now,
          },
        };
      }
      const delta = t.segmentStartedAtMs ? Math.max(0, now - t.segmentStartedAtMs) : 0;
      return {
        ...prev,
        activeTimer: {
          ...t,
          isPaused: true,
          segmentStartedAtMs: null,
          accumulatedMs: t.accumulatedMs + delta,
        },
      };
    });
  }, []);

  const handleSimulateAppLaunch = useCallback(
    (app: InstalledApp) => {
      const t = store.activeTimer;
      const isEnforcing =
        t.isRunning && !t.isPaused && !t.isBreakPhase && t.strictFocus;

      if (!isEnforcing) {
        setLastLaunchFeedback({
          app: app.label,
          allowed: true,
          reason: t.isBreakPhase
            ? 'Break phase active — apps are temporarily unrestricted.'
            : t.isPaused
            ? 'Timer is paused — restrictions suspended.'
            : 'Strict Focus Mode is not currently running.',
        });
        return;
      }

      if (app.protectedEssential) {
        setLastLaunchFeedback({
          app: app.label,
          allowed: true,
          reason: 'Essential system/emergency app — permanently protected from blocking.',
        });
        return;
      }

      if (activeProfile.allowedPackages.includes(app.packageName)) {
        setLastLaunchFeedback({
          app: app.label,
          allowed: true,
          reason: `Permitted by the ${activeProfile.name} whitelist.`,
        });
        return;
      }

      if (!store.permissions.accessibilityService && !store.permissions.usageAccess) {
        setLastLaunchFeedback({
          app: app.label,
          allowed: true,
          reason:
            'Both Accessibility and Usage Access are off — graceful fallback lets the timer continue without blocking.',
        });
        return;
      }

      // Intercept!
      const now = Date.now();
      setStore((prev) => ({
        ...prev,
        activeTimer: {
          ...prev.activeTimer,
          sessionBlockedAttempts: prev.activeTimer.sessionBlockedAttempts + 1,
          sessionBlockedAppTimeSec: prev.activeTimer.sessionBlockedAppTimeSec + 5,
          interceptedPackage: app.packageName,
          interceptedAtMs: now,
        },
        blockedAttempts: [
          {
            id: `blk-${now}`,
            sessionId: prev.activeTimer.activeSessionId || 'live',
            packageName: app.packageName,
            appLabel: app.label,
            timestamp: now,
            durationSec: 5,
          },
          ...prev.blockedAttempts,
        ],
      }));

      setLastLaunchFeedback({
        app: app.label,
        allowed: false,
        reason: store.permissions.accessibilityService
          ? 'Intercepted instantly via AccessibilityService (no screen content read).'
          : 'Detected via UsageStatsManager polling fallback (2.5s window).',
      });
      setActiveView('simulator');
      setPhoneRoute({ name: 'restriction', packageName: app.packageName });
    },
    [store.activeTimer, store.permissions, activeProfile]
  );

  const handleExportZip = useCallback(async () => {
    setIsExporting(true);
    try {
      const filename = await downloadAndroidProjectZip(androidFiles, buildTarget);
      showToast(`Exported ${filename} (${projectStats.totalFiles} files).`);
    } catch {
      showToast('Failed to generate ZIP archive. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [androidFiles, buildTarget, projectStats.totalFiles, showToast]);

  const handleTogglePermission = useCallback((key: keyof PermissionState) => {
    setStore((prev) => {
      const nextVal = !prev.permissions[key];
      const nextPerms = { ...prev.permissions, [key]: nextVal };
      // Keep Device Owner consistent with Device Admin
      if (key === 'deviceOwner' && nextVal) {
        nextPerms.deviceAdmin = true;
      }
      if (key === 'deviceAdmin' && !nextVal) {
        nextPerms.deviceOwner = false;
      }
      return { ...prev, permissions: nextPerms };
    });
  }, []);

  const handleCreateSubject = useCallback((subject: Omit<Subject, 'id' | 'createdAt'>) => {
    setStore((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        {
          ...subject,
          id: `subj-${Date.now()}`,
          createdAt: Date.now(),
        },
      ],
    }));
    showToast(`Added subject: ${subject.name}`);
  }, [showToast]);

  const handleDeleteSubject = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
    }));
    showToast('Subject removed.');
  }, [showToast]);

  const handleUpdateProfile = useCallback((profile: FocusProfile) => {
    setStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === profile.id ? profile : p)),
    }));
  }, []);

  const handleResetDemoData = useCallback(() => {
    const fresh = createInitialStore();
    setStore(fresh);
    setPhoneRoute({ name: 'tab', tab: 'home' });
    setLastLaunchFeedback(null);
    showToast('Local demo data restored.');
  }, [showToast]);

  return (
    <div className="min-h-screen bg-[#0D0F14] text-[#E6E9F0]">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onExportZip={handleExportZip}
        isExporting={isExporting}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        {activeView === 'simulator' && (
          <div className="space-y-8">
            {/* Concise Workbench Hero */}
            <div className="flex flex-col gap-3 border-b border-[#242A38] pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <h1 className="text-2xl font-bold tracking-tight text-[#E6E9F0] sm:text-3xl">
                  Offline-first Android study lockdown, configured for{' '}
                  {buildTarget === 'codeonthego' ? 'Code on the Go' : 'ZeroStudio'}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#949FB5]">
                  Test StudyCore’s Strict Focus Mode, Pomodoro cycles, app whitelists, and restriction screen directly below—then inspect or export the complete Java and XML Gradle project.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#667188] whitespace-nowrap shrink-0">
                <span>AGP 8.9.2</span>
                <span aria-hidden="true">·</span>
                <span>Gradle 8.11.1</span>
                <span aria-hidden="true">·</span>
                <span>{buildTarget === 'codeonthego' ? 'Kotlin DSL' : 'Groovy DSL'}</span>
                <span aria-hidden="true">·</span>
                <span>API 26–35</span>
              </div>
            </div>

            {/* Simulator Split Grid */}
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_460px] items-start">
              <div className="flex justify-center">
                <PhoneSimulator
                  store={store}
                  route={phoneRoute}
                  onNavigate={setPhoneRoute}
                  elapsedSec={elapsedSec}
                  remainingSec={remainingSec}
                  onStartSession={handleStartSession}
                  onPauseResume={handlePauseResume}
                  onSkipPhase={advancePhase}
                  onEndSession={finishSession}
                  onReturnFromRestriction={() => setPhoneRoute({ name: 'focus' })}
                  onCreateSubject={handleCreateSubject}
                  onDeleteSubject={handleDeleteSubject}
                  onUpdateProfile={handleUpdateProfile}
                  onTogglePermission={handleTogglePermission}
                  onToggleSchedule={(id) =>
                    setStore((prev) => ({
                      ...prev,
                      scheduledSessions: prev.scheduledSessions.map((s) =>
                        s.id === id ? { ...s, enabled: !s.enabled } : s
                      ),
                    }))
                  }
                  onUpdateDailyTarget={(minutes) =>
                    setStore((prev) => ({ ...prev, dailyTargetMinutes: minutes }))
                  }
                  onUpdateTimerPreference={(key, val) =>
                    setStore((prev) => ({
                      ...prev,
                      activeTimer: { ...prev.activeTimer, [key]: val },
                    }))
                  }
                />
              </div>

              <SimulatorHarness
                store={store}
                activeProfile={activeProfile}
                lastLaunchFeedback={lastLaunchFeedback}
                onSimulateAppLaunch={handleSimulateAppLaunch}
                onTogglePermission={handleTogglePermission}
                onOpenPermissionsView={() => setPhoneRoute({ name: 'permissions' })}
                onResetDemoData={handleResetDemoData}
                onStartSampleStrictSession={() =>
                  handleStartSession({
                    subjectId: store.subjects[0]?.id || 'subj-math',
                    profileId: 'prof-deep-work',
                    timerType: 'POMODORO',
                    strictFocus: true,
                    studyDurationSec: 50 * 60,
                    breakDurationSec: 10 * 60,
                    targetCycles: 4,
                  })
                }
                activeTimer={store.activeTimer}
              />
            </div>
          </div>
        )}

        {activeView === 'explorer' && (
          <ProjectExplorer
            files={androidFiles}
            buildTarget={buildTarget}
            onSelectBuildTarget={setBuildTarget}
            onExportZip={handleExportZip}
            isExporting={isExporting}
          />
        )}

        {activeView === 'guide' && (
          <BuildGuideView
            buildTarget={buildTarget}
            onSelectBuildTarget={setBuildTarget}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-[#242A38] py-6">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 px-4 text-xs text-[#667188] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span>StudyCore · Native Java &amp; XML · Zero backend or AI dependencies</span>
          <span>
            {projectStats.totalFiles} source files · Configured for{' '}
            {buildTarget === 'codeonthego'
              ? 'Code on the Go (Kotlin DSL · 4 GB RAM)'
              : 'ZeroStudio v20250701-NoChatai'}
          </span>
        </div>
      </footer>

      {/* Inline Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#323A4D] bg-[#141821] px-4 py-3 text-xs font-medium text-[#E6E9F0] shadow-xl shadow-black/50"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
