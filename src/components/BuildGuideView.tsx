import { useState } from 'react';
import { Check, Copy, ShieldAlert, Terminal } from 'lucide-react';

export function BuildGuideView() {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const copyCommand = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(id);
      setTimeout(() => setCopiedCmd(null), 1600);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const phases = [
    { num: '01', title: 'Project & Gradle Setup', detail: 'AGP 8.9.2, Gradle 8.11.1, JDK 17, API 26–35, zero third-party runtime dependencies.' },
    { num: '02', title: 'XML Layouts & Navigation', detail: 'Dark charcoal Material-inspired XML views, 4-tab bottom navigation, vector icons.' },
    { num: '03', title: 'SQLite & Session Persistence', detail: 'StudyDatabaseHelper stores subjects, profiles, profile_apps, sessions, and blocked_attempts.' },
    { num: '04', title: 'Timer & Foreground Service', detail: 'FocusTimerService uses SystemClock.elapsedRealtime() and API 35 specialUse foreground type.' },
    { num: '05', title: 'Installed App Discovery', detail: 'InstalledAppsHelper queries launchable apps via PackageManager while locking essential system tools.' },
    { num: '06', title: 'Usage Access Integration', detail: 'AppUsageTracker monitors foreground transitions with graceful fallback when permission is denied.' },
    { num: '07', title: 'Optional Accessibility Interception', detail: 'FocusAccessibilityService subscribes to window changes only (canRetrieveWindowContent="false").' },
    { num: '08', title: 'Optional Managed Lock Task Mode', detail: 'DevicePolicyHelper enables startLockTask() only on legitimately provisioned Device Owner devices.' },
    { num: '09', title: 'Offline Analytics & Canvas Charts', detail: 'StatisticsManager, CircularProgressView, and WeeklyBarChartView compute entirely offline.' },
    { num: '10', title: 'Reliability & Recovery', detail: 'BootReceiver restores active timers after reboot; emergency dialer and exit recovery stay accessible.' },
  ];

  const permissionMatrix = [
    {
      name: 'Usage Access',
      required: 'Optional',
      purpose: 'Reads foreground package transitions via UsageStatsManager & UsageEvents to measure time spent in blocked apps.',
      fallback: 'Study timer tracks accurately without per-app usage metrics.',
    },
    {
      name: 'Accessibility Service',
      required: 'Optional (Opt-in)',
      purpose: 'Instant foreground app interception to display RestrictionActivity. Never reads screen contents, messages, or passwords.',
      fallback: 'Falls back to UsageStats polling every 2.5s inside FocusTimerService.',
    },
    {
      name: 'Notifications',
      required: 'Recommended',
      purpose: 'Maintains ongoing countdown notification and break/completion alerts on Android 13+.',
      fallback: 'Timer state still persists and runs accurately via elapsed realtime.',
    },
    {
      name: 'Overlay Permission',
      required: 'Optional',
      purpose: 'Helps strict OEM Android skins present the restriction screen from background events.',
      fallback: 'Uses standard full-screen Activity intent.',
    },
    {
      name: 'Device Administrator',
      required: 'Optional Advanced',
      purpose: 'Registers StudyDeviceAdminReceiver. Alone, ordinary Device Admin cannot block other apps.',
      fallback: 'Standard Strict Focus Mode relies on Usage Access + Accessibility.',
    },
    {
      name: 'Device Owner (Lock Task)',
      required: 'Optional Dedicated Device',
      purpose: 'Enables genuine Android startLockTask() pinning using setLockTaskPackages().',
      fallback: 'Not needed for normal student phones.',
    },
  ];

  const sdkCmd = 'sdkmanager "platforms;android-35" "build-tools;35.0.0"';
  const buildCmd = 'gradle assembleDebug';
  const dpmCmd = 'adb shell dpm set-device-owner com.studycore.app/.receivers.StudyDeviceAdminReceiver';
  const removeDpmCmd = 'adb shell dpm remove-active-admin com.studycore.app/.receivers.StudyDeviceAdminReceiver';

  return (
    <div className="space-y-8">
      <div className="border-b border-[#242A38] pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-[#E6E9F0]">
          ZeroStudio Build & Architecture Guide
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#949FB5]">
          Exact toolchain verification, import steps for ZeroStudio v20250701-NoChatai, honest Android permission limits, and optional Device Owner Lock Task setup.
        </p>
      </div>

      {/* Toolchain Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Android Gradle Plugin', value: '8.9.2', note: 'Pure Java build' },
          { label: 'Gradle Wrapper', value: '8.11.1', note: 'Matched to AGP 8.9.x' },
          { label: 'Java Development Kit', value: 'JDK 17', note: 'No Kotlin or NDK' },
          { label: 'Android SDK Range', value: 'API 26–35', note: 'Android 8.0 to 15' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#242A38] bg-[#141821] p-4"
          >
            <div className="text-xs text-[#667188]">{item.label}</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#E6E9F0]">
              {item.value}
            </div>
            <div className="mt-0.5 text-xs text-[#949FB5]">{item.note}</div>
          </div>
        ))}
      </div>

      {/* ZeroStudio Import Steps */}
      <section className="rounded-xl border border-[#242A38] bg-[#141821] p-6">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-[#5B8CFF]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[#E6E9F0]">
            Building Directly on Android with ZeroStudio
          </h2>
        </div>

        <ol className="mt-4 space-y-3 text-sm text-[#949FB5]">
          <li>
            <span className="font-semibold text-[#E6E9F0]">1. Extract the project archive.</span>{' '}
            Click <span className="text-[#E6E9F0]">Export Android ZIP</span> and unzip <code className="font-mono text-xs text-[#E6E9F0]">StudyCore-ZeroStudio-Android.zip</code> into your ZeroStudio workspace folder.
          </li>
          <li>
            <span className="font-semibold text-[#E6E9F0]">2. Open in ZeroStudio.</span>{' '}
            Select the extracted <code className="font-mono text-xs text-[#E6E9F0]">StudyCore</code> folder containing <code className="font-mono text-xs text-[#E6E9F0]">settings.gradle</code>. Confirm ZeroStudio uses JDK 17.
          </li>
          <li>
            <span className="font-semibold text-[#E6E9F0]">3. Install Android 15 SDK platform if missing.</span>
            <CommandBlock id="sdk" command={sdkCmd} copied={copiedCmd === 'sdk'} onCopy={copyCommand} />
          </li>
          <li>
            <span className="font-semibold text-[#E6E9F0]">4. Sync and assemble the debug APK.</span> Because StudyCore uses zero third-party Maven runtime libraries, compilation works cleanly offline after SDK setup.
            <CommandBlock id="build" command={buildCmd} copied={copiedCmd === 'build'} onCopy={copyCommand} />
          </li>
        </ol>
      </section>

      {/* Permission Capability & Fallback Matrix */}
      <section className="overflow-hidden rounded-xl border border-[#242A38] bg-[#141821]">
        <div className="border-b border-[#242A38] px-6 py-4">
          <h2 className="text-base font-semibold text-[#E6E9F0]">
            Permission Matrix & Honest Android Limitations
          </h2>
          <p className="mt-1 text-xs text-[#949FB5]">
            StudyCore never hides behavior, never reads screen contents, and never uses anti-uninstall tricks.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#242A38] text-[#667188]">
                <th className="px-6 py-3 font-medium">Permission</th>
                <th className="px-4 py-3 font-medium">Requirement</th>
                <th className="px-4 py-3 font-medium">Legitimate Purpose</th>
                <th className="px-6 py-3 font-medium">Fallback When Denied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242A38]">
              {permissionMatrix.map((row) => (
                <tr key={row.name} className="hover:bg-[#1A1F2B]/60">
                  <td className="px-6 py-3.5 font-medium text-[#E6E9F0] whitespace-nowrap">
                    {row.name}
                  </td>
                  <td className="px-4 py-3.5 text-[#949FB5] whitespace-nowrap">
                    {row.required}
                  </td>
                  <td className="px-4 py-3.5 text-[#949FB5]">{row.purpose}</td>
                  <td className="px-6 py-3.5 text-[#667188]">{row.fallback}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Optional Managed-Device Lock Task Guide */}
      <section className="rounded-xl border border-[#242A38] bg-[#141821] p-6">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-[#E6E9F0]">
              Optional Managed-Device Lock Task Mode (Device Owner Only)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#949FB5]">
              Standard Device Administrator permission cannot block other apps. True Android Lock Task pinning works only when StudyCore is intentionally provisioned as Device Owner on a fresh, dedicated study device with no personal accounts added.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <div className="text-xs font-medium text-[#E6E9F0]">Provision Device Owner via ADB</div>
                <CommandBlock id="dpm" command={dpmCmd} copied={copiedCmd === 'dpm'} onCopy={copyCommand} />
              </div>
              <div>
                <div className="text-xs font-medium text-[#E6E9F0]">Remove Device Owner / Recovery</div>
                <CommandBlock id="undpm" command={removeDpmCmd} copied={copiedCmd === 'undpm'} onCopy={copyCommand} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10-Phase Architecture Checklist */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-[#E6E9F0]">
          10-Phase Implementation Architecture
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {phases.map((p) => (
            <div
              key={p.num}
              className="flex gap-3.5 rounded-xl border border-[#242A38] bg-[#141821] p-4"
            >
              <span className="font-mono text-xs font-semibold tabular-nums text-[#5B8CFF]">
                {p.num}.
              </span>
              <div>
                <div className="text-sm font-semibold text-[#E6E9F0]">{p.title}</div>
                <p className="mt-0.5 text-xs leading-relaxed text-[#949FB5]">{p.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function CommandBlock({
  id,
  command,
  copied,
  onCopy,
}: {
  id: string;
  command: string;
  copied: boolean;
  onCopy: (id: string, text: string) => void;
}) {
  return (
    <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-[#242A38] bg-[#0B0D12] px-3.5 py-2.5">
      <code className="overflow-x-auto font-mono text-xs text-[#D2D8E6] whitespace-nowrap">
        {command}
      </code>
      <button
        type="button"
        onClick={() => onCopy(id, command)}
        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#242A38] bg-[#141821] px-2.5 py-1 text-[11px] text-[#949FB5] hover:text-[#E6E9F0]"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" aria-hidden="true" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
}
