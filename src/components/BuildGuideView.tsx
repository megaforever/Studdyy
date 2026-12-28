import { useState } from 'react';
import { Check, Copy, Cpu, ShieldAlert, Terminal, Wrench } from 'lucide-react';
import type { BuildTarget } from '../types';

interface BuildGuideViewProps {
  buildTarget: BuildTarget;
  onSelectBuildTarget: (target: BuildTarget) => void;
}

export function BuildGuideView({
  buildTarget,
  onSelectBuildTarget,
}: BuildGuideViewProps) {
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

  const cogoCompatibility = [
    {
      check: 'JDK Version',
      status: 'Compatible (via JDK 21)',
      detail:
        'Code on the Go bundles JDK 21 rather than standalone JDK 17. Gradle 8.11.1 + AGP 8.9.2 officially run on JDK 21 and compile JavaVersion.VERSION_17 bytecode cleanly.',
    },
    {
      check: 'AGP 8.9.2 & Gradle 8.11.1',
      status: 'Supported',
      detail:
        'CoGo officially supports AGP 7.3.0 through 8.11.0+ (up to 9.3.1 on newer releases). No downgrade required.',
    },
    {
      check: 'Kotlin DSL & Version Catalog',
      status: 'Supported',
      detail:
        'Handles settings.gradle.kts, build.gradle.kts, app/build.gradle.kts, and gradle/libs.versions.toml natively.',
    },
    {
      check: 'Java & XML Layouts',
      status: 'Supported',
      detail:
        'Preserved as-is. No Kotlin source conversion and no Jetpack Compose migration.',
    },
    {
      check: 'Android SDK 35 & Build Tools',
      status: 'Install if missing',
      detail:
        'Requires platforms;android-35, build-tools;35.0.0, platform-tools, and cmdline-tools;latest under $ANDROID_HOME.',
    },
    {
      check: 'External Maven Repos',
      status: 'Online first sync',
      detail:
        'Needed only once to fetch AGP 8.9.2 and Gradle 8.11.1 if uncached. Zero runtime app dependencies keep future builds offline.',
    },
    {
      check: '4 GB RAM Redmi Note 11',
      status: 'Tight — tune required',
      detail:
        'CoGo lists ~1.5 GB free RAM minimum (4 GB free recommended). On 4 GB total RAM / MIUI Android 13, apply the lean gradle.properties and Phantom Process Killer fix below.',
    },
  ];

  const phases = [
    { num: '01', title: 'Project & Gradle Setup', detail: 'AGP 8.9.2, Gradle 8.11.1, Java 17 bytecode, API 26–35, zero third-party runtime dependencies.' },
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

  const inspectCmd = 'echo "ANDROID_HOME=$ANDROID_HOME" && java -version && sdkmanager --list_installed';
  const cogoSdkCmd = 'yes | sdkmanager --licenses && sdkmanager "platforms;android-35" "build-tools;35.0.0" "platform-tools" "cmdline-tools;latest"';
  const phantomCmd = 'adb shell settings put global settings_enable_monitor_phantom_procs false && adb shell /system/bin/device_config put activity_manager max_phantom_processes 2147483647';
  const cogoDebugCmd = 'chmod +x gradlew && ./gradlew assembleDebug --no-parallel --max-workers=1';
  const cogoReleaseCmd = './gradlew assembleRelease --no-parallel --max-workers=1';
  const logcatCmd = 'adb logcat -s StudyCore:* AndroidRuntime:E';
  const gradlePropsText = `org.gradle.jvmargs=-Xmx768m -XX:MaxMetaspaceSize=384m -XX:+UseG1GC -Dfile.encoding=UTF-8
org.gradle.daemon=true
org.gradle.parallel=false
org.gradle.workers.max=1
org.gradle.caching=false
org.gradle.vfs.watch=false
kotlin.compiler.execution.strategy=in-process
android.useAndroidX=false
android.nonTransitiveRClass=true`;

  const zeroSdkCmd = 'sdkmanager "platforms;android-35" "build-tools;35.0.0"';
  const zeroBuildCmd = 'gradle assembleDebug';
  const dpmCmd = 'adb shell dpm set-device-owner com.studycore.app/.receivers.StudyDeviceAdminReceiver';
  const removeDpmCmd = 'adb shell dpm remove-active-admin com.studycore.app/.receivers.StudyDeviceAdminReceiver';

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#242A38] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#E6E9F0]">
            {buildTarget === 'codeonthego'
              ? 'Code on the Go Configuration & Build Guide'
              : 'ZeroStudio Build & Architecture Guide'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#949FB5]">
            {buildTarget === 'codeonthego'
              ? 'Verified setup preserving AGP 8.9.2, Gradle 8.11.1, Java 17 bytecode, XML layouts, and Kotlin DSL — tuned for a 4 GB RAM Redmi Note 11 (Android 13).'
              : 'Exact toolchain verification, import steps for ZeroStudio v20250701-NoChatai, honest Android permission limits, and optional Device Owner Lock Task setup.'}
          </p>
        </div>

        <div
          role="group"
          aria-label="Target Android IDE"
          className="inline-flex shrink-0 rounded-lg border border-[#242A38] bg-[#141821] p-1"
        >
          <button
            type="button"
            onClick={() => onSelectBuildTarget('codeonthego')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              buildTarget === 'codeonthego'
                ? 'bg-[#5B8CFF] text-[#0B0E14] font-semibold'
                : 'text-[#949FB5] hover:text-[#E6E9F0]'
            }`}
          >
            Code on the Go (Kotlin DSL)
          </button>
          <button
            type="button"
            onClick={() => onSelectBuildTarget('zerostudio')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              buildTarget === 'zerostudio'
                ? 'bg-[#5B8CFF] text-[#0B0E14] font-semibold'
                : 'text-[#949FB5] hover:text-[#E6E9F0]'
            }`}
          >
            ZeroStudio (Groovy)
          </button>
        </div>
      </div>

      {/* Toolchain Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Android Gradle Plugin', value: '8.9.2', note: buildTarget === 'codeonthego' ? 'Kotlin DSL + catalog' : 'Groovy DSL build' },
          { label: 'Gradle Wrapper', value: '8.11.1', note: 'Paired with AGP 8.9.x' },
          {
            label: 'Java Compatibility',
            value: buildTarget === 'codeonthego' ? 'Java 17 / JDK 21' : 'JDK 17',
            note: buildTarget === 'codeonthego' ? 'Bundled JDK 21 runtime' : 'No Kotlin or NDK',
          },
          { label: 'Android SDK Range', value: 'API 26–35', note: 'Build Tools 35.0.0' },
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

      {buildTarget === 'codeonthego' ? (
        <>
          {/* 1. Compatibility Assessment */}
          <section className="overflow-hidden rounded-xl border border-[#242A38] bg-[#141821]">
            <div className="border-b border-[#242A38] px-6 py-4">
              <h2 className="text-base font-semibold text-[#E6E9F0]">
                1. Verified Compatibility Assessment (appdevforall/CodeOnTheGo)
              </h2>
              <p className="mt-1 text-xs text-[#949FB5]">
                No AGP downgrade, no Java-to-Kotlin rewrite, and no Jetpack Compose migration needed.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#242A38] text-[#667188]">
                    <th className="px-6 py-3 font-medium">Component</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Verified Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#242A38]">
                  {cogoCompatibility.map((row) => (
                    <tr key={row.check} className="hover:bg-[#1A1F2B]/60">
                      <td className="px-6 py-3.5 font-medium text-[#E6E9F0] whitespace-nowrap">
                        {row.check}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={
                            row.status.includes('Tight')
                              ? 'text-[#F59E0B] font-medium'
                              : row.status.includes('Install') || row.status.includes('Online')
                              ? 'text-[#5B8CFF] font-medium'
                              : 'text-[#10B981] font-medium'
                          }
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-[#949FB5]">{row.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 2. Environment Inspection & SDK 35 */}
          <section className="rounded-xl border border-[#242A38] bg-[#141821] p-6">
            <div className="flex items-center gap-2.5">
              <Terminal className="h-4 w-4 text-[#5B8CFF]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[#E6E9F0]">
                2. Environment Inspection & SDK 35 Setup
              </h2>
            </div>
            <div className="mt-4 space-y-4 text-sm text-[#949FB5]">
              <div>
                <div className="text-xs font-medium text-[#E6E9F0]">
                  Inspect bundled JDK, ANDROID_HOME, and installed platforms inside CoGo’s terminal:
                </div>
                <CommandBlock id="inspect" command={inspectCmd} copied={copiedCmd === 'inspect'} onCopy={copyCommand} />
              </div>
              <div>
                <div className="text-xs font-medium text-[#E6E9F0]">
                  Install missing SDK 35, Build Tools 35.0.0, Platform Tools, Command-line Tools & licenses:
                </div>
                <CommandBlock id="cogo-sdk" command={cogoSdkCmd} copied={copiedCmd === 'cogo-sdk'} onCopy={copyCommand} />
              </div>
            </div>
          </section>

          {/* 3. 4 GB RAM Redmi Note 11 Optimization */}
          <section className="rounded-xl border border-[#242A38] bg-[#141821] p-6">
            <div className="flex items-center gap-2.5">
              <Cpu className="h-4 w-4 text-[#8B6CFF]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[#E6E9F0]">
                3. Resource Tuning for Redmi Note 11 (4 GB RAM · Android 13 / MIUI)
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#949FB5]">
              Default Gradle settings spawn parallel workers and a separate Kotlin DSL compiler daemon that quickly trigger MIUI’s Low Memory Killer. The exported <code className="font-mono text-[#E6E9F0]">gradle.properties</code> already applies the lean profile below:
            </p>
            <div className="mt-3 rounded-lg border border-[#242A38] bg-[#0B0D12] p-4">
              <div className="flex items-center justify-between pb-2">
                <span className="font-mono text-[11px] text-[#667188]">gradle.properties</span>
                <button
                  type="button"
                  onClick={() => copyCommand('props', gradlePropsText)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#242A38] bg-[#141821] px-2.5 py-1 text-[11px] text-[#949FB5] hover:text-[#E6E9F0]"
                >
                  {copiedCmd === 'props' ? (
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
              <pre className="overflow-x-auto font-mono text-xs leading-5 text-[#D2D8E6]">
                {gradlePropsText}
              </pre>
            </div>

            <ol className="mt-4 space-y-2.5 text-xs text-[#949FB5]">
              <li>
                <span className="font-medium text-[#E6E9F0]">MIUI Battery Saver:</span> App Info → Code on the Go → Battery Saver → <span className="text-[#E6E9F0]">No restrictions</span>.
              </li>
              <li>
                <span className="font-medium text-[#E6E9F0]">Autostart & Recents Lock:</span> Enable Autostart, close other apps before building, and lock Code on the Go in Recents.
              </li>
              <li>
                <span className="font-medium text-[#E6E9F0]">Android 13 Phantom Process Killer (if builds die with Signal 9):</span> Run once via wireless ADB:
                <CommandBlock id="phantom" command={phantomCmd} copied={copiedCmd === 'phantom'} onCopy={copyCommand} />
              </li>
            </ol>
          </section>

          {/* 4. Exact Build Commands & APK Paths */}
          <section className="rounded-xl border border-[#242A38] bg-[#141821] p-6">
            <div className="flex items-center gap-2.5">
              <Wrench className="h-4 w-4 text-[#5B8CFF]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[#E6E9F0]">
                4. Build Workflow, APK Output & Logcat
              </h2>
            </div>
            <div className="mt-4 space-y-4 text-xs text-[#949FB5]">
              <div>
                <div className="font-medium text-[#E6E9F0]">Debug APK (uses Gradle wrapper with single worker):</div>
                <CommandBlock id="cogo-dbg" command={cogoDebugCmd} copied={copiedCmd === 'cogo-dbg'} onCopy={copyCommand} />
                <div className="mt-1.5 font-mono text-[11px] text-[#667188]">
                  Output: app/build/outputs/apk/debug/app-debug.apk
                </div>
              </div>
              <div>
                <div className="font-medium text-[#E6E9F0]">Release APK (unsigned until signed with your keystore):</div>
                <CommandBlock id="cogo-rel" command={cogoReleaseCmd} copied={copiedCmd === 'cogo-rel'} onCopy={copyCommand} />
                <div className="mt-1.5 font-mono text-[11px] text-[#667188]">
                  Output: app/build/outputs/apk/release/app-release-unsigned.apk
                </div>
              </div>
              <div>
                <div className="font-medium text-[#E6E9F0]">Read crash traces & StudyCore logs via Logcat:</div>
                <CommandBlock id="logcat" command={logcatCmd} copied={copiedCmd === 'logcat'} onCopy={copyCommand} />
              </div>
            </div>
          </section>

          {/* 5. Troubleshooting */}
          <section className="rounded-xl border border-[#242A38] bg-[#141821] p-6">
            <h2 className="text-base font-semibold text-[#E6E9F0]">
              5. Common Troubleshooting on 4 GB RAM / Android 13
            </h2>
            <dl className="mt-4 grid gap-4 md:grid-cols-2 text-xs">
              <div>
                <dt className="font-semibold text-[#E6E9F0]">No application module found</dt>
                <dd className="mt-1 leading-relaxed text-[#949FB5]">
                  Make sure you opened the folder that directly contains <code className="font-mono text-[#E6E9F0]">settings.gradle.kts</code> and <code className="font-mono text-[#E6E9F0]">app/</code> (not a double-nested parent folder). Then run a full <strong>Gradle Sync</strong> and check Build Output — any sync error (missing SDK 35, offline first sync, or missing <code className="font-mono text-[#E6E9F0]">gradlew</code>) hides the <code className="font-mono text-[#E6E9F0]">:app</code> module.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#E6E9F0]">Process killed (Signal 9)</dt>
                <dd className="mt-1 leading-relaxed text-[#949FB5]">
                  Disable Android 13 Phantom Process Killer via ADB above, close background apps, and lower <code className="font-mono text-[#E6E9F0]">-Xmx768m</code> to <code className="font-mono text-[#E6E9F0]">-Xmx512m</code> in <code className="font-mono text-[#E6E9F0]">gradle.properties</code>.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#E6E9F0]">OutOfMemoryError during dexing</dt>
                <dd className="mt-1 leading-relaxed text-[#949FB5]">
                  Keep <code className="font-mono text-[#E6E9F0]">org.gradle.workers.max=1</code> and <code className="font-mono text-[#E6E9F0]">org.gradle.parallel=false</code>. Only raise heap to <code className="font-mono text-[#E6E9F0]">-Xmx896m</code> after clearing Recents.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#E6E9F0]">SDK location not found</dt>
                <dd className="mt-1 leading-relaxed text-[#949FB5]">
                  Create <code className="font-mono text-[#E6E9F0]">local.properties</code> in the project root with <code className="font-mono text-[#E6E9F0]">sdk.dir=&lt;ANDROID_HOME&gt;</code> using the path printed by <code className="font-mono text-[#E6E9F0]">echo $ANDROID_HOME</code>.
                </dd>
              </div>
            </dl>
          </section>
        </>
      ) : (
        /* ZeroStudio Import Steps */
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
              <CommandBlock id="sdk" command={zeroSdkCmd} copied={copiedCmd === 'sdk'} onCopy={copyCommand} />
            </li>
            <li>
              <span className="font-semibold text-[#E6E9F0]">4. Sync and assemble the debug APK.</span> Because StudyCore uses zero third-party Maven runtime libraries, compilation works cleanly offline after SDK setup.
              <CommandBlock id="build" command={zeroBuildCmd} copied={copiedCmd === 'build'} onCopy={copyCommand} />
            </li>
          </ol>
        </section>
      )}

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
