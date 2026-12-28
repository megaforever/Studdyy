import { Lock, RotateCcw, Shield, Smartphone, Unlock } from 'lucide-react';
import { INSTALLED_APPS } from '../data/seedData';
import type {
  ActiveTimerState,
  FocusProfile,
  InstalledApp,
  PermissionState,
  StudyCoreStore,
} from '../types';

interface SimulatorHarnessProps {
  store: StudyCoreStore;
  activeProfile: FocusProfile;
  lastLaunchFeedback: { app: string; allowed: boolean; reason: string } | null;
  onSimulateAppLaunch: (app: InstalledApp) => void;
  onTogglePermission: (key: keyof PermissionState) => void;
  onOpenPermissionsView: () => void;
  onResetDemoData: () => void;
  onStartSampleStrictSession: () => void;
  activeTimer: ActiveTimerState;
}

export function SimulatorHarness({
  store,
  activeProfile,
  lastLaunchFeedback,
  onSimulateAppLaunch,
  onTogglePermission,
  onOpenPermissionsView,
  onResetDemoData,
  onStartSampleStrictSession,
  activeTimer,
}: SimulatorHarnessProps) {
  const testApps = INSTALLED_APPS.filter((a) =>
    [
      'com.android.dialer',
      'com.android.calculator2',
      'org.khanacademy.android',
      'com.whatsapp',
      'com.instagram.android',
      'com.google.android.youtube',
      'com.zhiliaoapp.musically',
      'com.discord',
    ].includes(a.packageName)
  );

  const isEnforcing =
    activeTimer.isRunning &&
    !activeTimer.isPaused &&
    !activeTimer.isBreakPhase &&
    activeTimer.strictFocus;

  const permRows: Array<{
    key: keyof PermissionState;
    label: string;
    detail: string;
  }> = [
    {
      key: 'usageAccess',
      label: 'Usage Access',
      detail: 'Tracks foreground app transitions via UsageStatsManager',
    },
    {
      key: 'accessibilityService',
      label: 'Accessibility Service',
      detail: 'Instant interception with canRetrieveWindowContent=false',
    },
    {
      key: 'notifications',
      label: 'Notifications',
      detail: 'Persistent foreground service timer & break alerts',
    },
    {
      key: 'deviceAdmin',
      label: 'Device Admin (Optional)',
      detail: 'Alone cannot block apps; required only for managed receiver',
    },
    {
      key: 'deviceOwner',
      label: 'Device Owner Lock Task',
      detail: 'Legitimate ADB provisioning for managed-device pinning',
    },
  ];

  return (
    <aside className="space-y-6">
      {/* Test App Launcher */}
      <section className="rounded-xl border border-[#242A38] bg-[#141821] p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#E6E9F0]">
              App Restriction Tester
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#949FB5]">
              {isEnforcing
                ? `Strict Focus is active under ${activeProfile.name}. Tap any app below to simulate launching it on Android.`
                : 'Start a Strict Focus session on the phone—or launch a quick sample below—to test live app blocking.'}
            </p>
          </div>
          <Smartphone className="h-4 w-4 shrink-0 text-[#667188]" aria-hidden="true" />
        </div>

        {!isEnforcing && (
          <button
            type="button"
            onClick={onStartSampleStrictSession}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#8B6CFF] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#9D82FF]"
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Start Strict Focus (Deep Work · 50/10)</span>
          </button>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          {testApps.map((app) => {
            const whitelisted =
              app.protectedEssential ||
              activeProfile.allowedPackages.includes(app.packageName);
            const willBlock = isEnforcing && !whitelisted;
            return (
              <button
                key={app.packageName}
                type="button"
                onClick={() => onSimulateAppLaunch(app)}
                className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-[#242A38] bg-[#1A1F2B] px-3 py-2 text-left transition-colors hover:border-[#323A4D] hover:bg-[#202636]"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-[#E6E9F0]">
                    {app.label}
                  </div>
                  <div className="truncate text-[11px] text-[#667188]">
                    {app.protectedEssential
                      ? 'Protected'
                      : whitelisted
                      ? 'Whitelisted'
                      : 'Blocked in Strict'}
                  </div>
                </div>
                {willBlock ? (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" aria-hidden="true" />
                ) : (
                  <Unlock className="h-3.5 w-3.5 shrink-0 text-[#10B981]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {lastLaunchFeedback && (
          <div className="mt-3 rounded-lg border border-[#242A38] bg-[#0D0F14] px-3 py-2.5 text-xs">
            <span
              className={
                lastLaunchFeedback.allowed
                  ? 'font-medium text-[#10B981]'
                  : 'font-medium text-[#EF4444]'
              }
            >
              {lastLaunchFeedback.allowed ? 'Allowed' : 'Intercepted'} ·{' '}
              {lastLaunchFeedback.app}
            </span>
            <p className="mt-0.5 text-[#949FB5]">{lastLaunchFeedback.reason}</p>
          </div>
        )}
      </section>

      {/* Permission Simulation */}
      <section className="rounded-xl border border-[#242A38] bg-[#141821] p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#E6E9F0]">
            Android Permissions State
          </h2>
          <button
            type="button"
            onClick={onOpenPermissionsView}
            className="text-xs font-medium text-[#5B8CFF] hover:underline whitespace-nowrap shrink-0"
          >
            Open onboarding
          </button>
        </div>
        <p className="mt-1 text-xs text-[#949FB5]">
          Toggle permissions to verify StudyCore’s honest fallback behavior when access is denied.
        </p>

        <div className="mt-4 divide-y divide-[#242A38]">
          {permRows.map((row) => {
            const enabled = store.permissions[row.key];
            return (
              <div
                key={row.key}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#E6E9F0]">
                    {row.label}
                  </div>
                  <div className="text-[11px] text-[#667188]">{row.detail}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => onTogglePermission(row.key)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    enabled ? 'bg-[#5B8CFF]' : 'bg-[#262C3B]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      enabled ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Local SQLite Mirror Snapshot */}
      <section className="rounded-xl border border-[#242A38] bg-[#141821] p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#E6E9F0]">
            Local Database Snapshot
          </h2>
          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#949FB5] transition-colors hover:text-[#E6E9F0]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset data</span>
          </button>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
          <div>
            <dt className="text-[#667188]">Subjects</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#E6E9F0]">
              {store.subjects.length}
            </dd>
          </div>
          <div>
            <dt className="text-[#667188]">Focus profiles</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#E6E9F0]">
              {store.profiles.length}
            </dd>
          </div>
          <div>
            <dt className="text-[#667188]">Study sessions</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#E6E9F0]">
              {store.sessions.length}
            </dd>
          </div>
          <div>
            <dt className="text-[#667188]">Blocked attempts</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#E6E9F0]">
              {store.blockedAttempts.length}
            </dd>
          </div>
        </dl>
      </section>
    </aside>
  );
}
