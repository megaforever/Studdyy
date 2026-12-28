import type { AndroidFileEntry } from '../types';

export const JAVA_SYSTEM_FILES: AndroidFileEntry[] = [
  {
    path: 'app/src/main/java/com/studycore/app/utils/NotificationHelper.java',
    language: 'java',
    category: 'Java Source',
    description: 'Creates API 26+ notification channels and persistent foreground session notifications.',
    content: `package com.studycore.app.utils;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import com.studycore.app.R;
import com.studycore.app.activities.FocusModeActivity;

public final class NotificationHelper {
    private NotificationHelper() {}

    public static void ensureChannels(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        NotificationChannel sessionChannel = new NotificationChannel(
                Constants.CHANNEL_SESSION_ID,
                "Active Study Session",
                NotificationManager.IMPORTANCE_LOW
        );
        sessionChannel.setDescription("Ongoing timer countdown while StudyCore tracks your session.");
        sessionChannel.setShowBadge(false);
        nm.createNotificationChannel(sessionChannel);

        NotificationChannel alertsChannel = new NotificationChannel(
                Constants.CHANNEL_ALERTS_ID,
                "Study Alerts & Reminders",
                NotificationManager.IMPORTANCE_DEFAULT
        );
        alertsChannel.setDescription("Session completion alerts and scheduled study reminders.");
        nm.createNotificationChannel(alertsChannel);
    }

    public static Notification buildSessionNotification(Context context, String title, String text) {
        ensureChannels(context);
        Intent intent = new Intent(context, FocusModeActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(context, 0, intent, flags);

        return new Notification.Builder(context, Constants.CHANNEL_SESSION_ID)
                .setSmallIcon(R.drawable.ic_shield_lock)
                .setContentTitle(title)
                .setContentText(text)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setContentIntent(pi)
                .build();
    }

    public static void notifyCompletion(Context context, String title, String text) {
        ensureChannels(context);
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Notification notification = new Notification.Builder(context, Constants.CHANNEL_ALERTS_ID)
                .setSmallIcon(R.drawable.ic_studycore_logo)
                .setContentTitle(title)
                .setContentText(text)
                .setAutoCancel(true)
                .build();
        nm.notify(Constants.NOTIFICATION_COMPLETE_ID, notification);
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/utils/InstalledAppsHelper.java',
    language: 'java',
    category: 'Java Source',
    description: 'Discovers all installed launchable applications using PackageManager and marks essential system tools.',
    content: `package com.studycore.app.utils;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.drawable.Drawable;

import com.studycore.app.models.AppEntry;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public final class InstalledAppsHelper {
    private InstalledAppsHelper() {}

    public static List<AppEntry> loadLaunchableApps(Context context, Set<String> allowedPackages) {
        PackageManager pm = context.getPackageManager();
        Intent launcherIntent = new Intent(Intent.ACTION_MAIN);
        launcherIntent.addCategory(Intent.CATEGORY_LAUNCHER);

        List<ResolveInfo> resolved = pm.queryIntentActivities(launcherIntent, 0);
        Set<String> seen = new HashSet<>();
        List<AppEntry> result = new ArrayList<>();

        for (ResolveInfo info : resolved) {
            if (info.activityInfo == null) continue;
            String pkg = info.activityInfo.packageName;
            if (!seen.add(pkg)) continue;

            CharSequence rawLabel = info.loadLabel(pm);
            String label = rawLabel != null ? rawLabel.toString() : pkg;
            Drawable icon = info.loadIcon(pm);
            boolean protectedEssential = Constants.PROTECTED_PACKAGES.contains(pkg);
            boolean isAllowed = protectedEssential || allowedPackages.contains(pkg);
            result.add(new AppEntry(pkg, label, icon, protectedEssential, isAllowed));
        }

        Collections.sort(result, new Comparator<AppEntry>() {
            @Override
            public int compare(AppEntry a, AppEntry b) {
                if (a.protectedEssential != b.protectedEssential) {
                    return a.protectedEssential ? -1 : 1;
                }
                return a.label.compareToIgnoreCase(b.label);
            }
        });
        return result;
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/restrictions/FocusProfileManager.java',
    language: 'java',
    category: 'Java Source',
    description: 'High-level manager for Deep Work, Normal Study, Reading, and Custom focus profiles.',
    content: `package com.studycore.app.restrictions;

import android.content.Context;

import com.studycore.app.database.StudyDatabaseHelper;
import com.studycore.app.models.FocusProfile;

import java.util.List;
import java.util.Set;

public class FocusProfileManager {
    private final StudyDatabaseHelper db;

    public FocusProfileManager(Context context) {
        this.db = StudyDatabaseHelper.getInstance(context);
    }

    public List<FocusProfile> getProfiles() {
        return db.getAllProfiles();
    }

    public FocusProfile getProfile(long id) {
        FocusProfile profile = db.getProfileById(id);
        if (profile != null) return profile;
        List<FocusProfile> all = db.getAllProfiles();
        return all.isEmpty() ? null : all.get(0);
    }

    public void saveProfile(FocusProfile profile) {
        db.updateProfile(profile);
    }

    public void updateWhitelist(long profileId, Set<String> allowedPackages) {
        db.replaceAllowedPackages(profileId, allowedPackages);
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/restrictions/AppUsageTracker.java',
    language: 'java',
    category: 'Java Source',
    description: 'Queries UsageStatsManager and UsageEvents to observe the current foreground app when permission is granted.',
    content: `package com.studycore.app.restrictions;

import android.accessibilityservice.AccessibilityServiceInfo;
import android.app.AppOpsManager;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.os.Build;
import android.os.Process;
import android.view.accessibility.AccessibilityManager;

import com.studycore.app.accessibility.FocusAccessibilityService;

public class AppUsageTracker {
    private final Context context;
    private long lastForegroundEventTimestamp = 0L;

    public AppUsageTracker(Context context) {
        this.context = context.getApplicationContext();
    }

    public boolean hasUsageAccess() {
        AppOpsManager appOps = (AppOpsManager) context.getSystemService(Context.APP_OPS_SERVICE);
        if (appOps == null) return false;
        int mode;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            mode = appOps.unsafeCheckOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    Process.myUid(),
                    context.getPackageName()
            );
        } else {
            // unsafeCheckOpNoThrow was added in API 29; use its older equivalent on API 26–28.
            mode = appOps.checkOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    Process.myUid(),
                    context.getPackageName()
            );
        }
        return mode == AppOpsManager.MODE_ALLOWED;
    }

    public boolean isAccessibilityServiceEnabled() {
        AccessibilityManager manager = (AccessibilityManager) context.getSystemService(Context.ACCESSIBILITY_SERVICE);
        if (manager == null) return false;
        for (AccessibilityServiceInfo service : manager.getEnabledAccessibilityServiceList(
                AccessibilityServiceInfo.FEEDBACK_ALL_MASK)) {
            if (service.getResolveInfo() == null || service.getResolveInfo().serviceInfo == null) continue;
            String packageName = service.getResolveInfo().serviceInfo.packageName;
            String serviceName = service.getResolveInfo().serviceInfo.name;
            if (context.getPackageName().equals(packageName)
                    && FocusAccessibilityService.class.getName().equals(serviceName)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Returns the most recent NEW foreground package observed inside the last windowMs,
     * or null if Usage Access is revoked or no transition occurred.
     */
    public String queryForegroundPackage(long windowMs) {
        if (!hasUsageAccess()) return null;
        UsageStatsManager usm = (UsageStatsManager) context.getSystemService(Context.USAGE_STATS_SERVICE);
        if (usm == null) return null;

        long now = System.currentTimeMillis();
        UsageEvents events = usm.queryEvents(now - windowMs, now);
        if (events == null) return null;

        UsageEvents.Event event = new UsageEvents.Event();
        String lastPackage = null;
        long lastTs = 0L;
        int foregroundEventType = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                ? UsageEvents.Event.ACTIVITY_RESUMED
                : UsageEvents.Event.MOVE_TO_FOREGROUND;
        while (events.hasNextEvent()) {
            events.getNextEvent(event);
            if (event.getEventType() == foregroundEventType
                    && event.getTimeStamp() > lastForegroundEventTimestamp
                    && event.getTimeStamp() >= lastTs) {
                lastTs = event.getTimeStamp();
                lastPackage = event.getPackageName();
            }
        }
        if (lastTs > lastForegroundEventTimestamp) {
            lastForegroundEventTimestamp = lastTs;
        }
        return lastPackage;
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/restrictions/AppRestrictionManager.java',
    language: 'java',
    category: 'Java Source',
    description: 'Central policy gate evaluating whether a foreground package must trigger StudyCore RestrictionActivity.',
    content: `package com.studycore.app.restrictions;

import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;

import com.studycore.app.activities.RestrictionActivity;
import com.studycore.app.database.StudyDatabaseHelper;
import com.studycore.app.preferences.FocusPreferences;
import com.studycore.app.utils.Constants;

import java.util.Set;

public class AppRestrictionManager {
    private final Context context;
    private final FocusPreferences prefs;
    private final StudyDatabaseHelper db;

    public AppRestrictionManager(Context context) {
        this.context = context.getApplicationContext();
        this.prefs = new FocusPreferences(this.context);
        this.db = StudyDatabaseHelper.getInstance(this.context);
    }

    public boolean shouldBlockPackage(String packageName) {
        if (packageName == null || packageName.isEmpty()) return false;
        if (!prefs.isRunning() || prefs.isPaused() || prefs.isBreakPhase()) return false;
        if (!prefs.isStrictFocusActive()) return false;

        // Essential system, emergency, dialer, alarm, and StudyCore are never blocked.
        if (Constants.PROTECTED_PACKAGES.contains(packageName)) return false;

        Set<String> allowed = db.getAllowedPackages(prefs.getProfileId());
        return !allowed.contains(packageName);
    }

    public void interceptBlockedApp(String packageName) {
        String label = resolveLabel(packageName);
        prefs.incrementBlockedAttempt(5L);
        db.logBlockedAttempt(0L, packageName, label, 5L);

        Intent intent = new Intent(context, RestrictionActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra(Constants.EXTRA_BLOCKED_PACKAGE, packageName);
        intent.putExtra(Constants.EXTRA_BLOCKED_LABEL, label);
        context.startActivity(intent);
    }

    private String resolveLabel(String packageName) {
        try {
            PackageManager pm = context.getPackageManager();
            ApplicationInfo info = pm.getApplicationInfo(packageName, 0);
            CharSequence label = pm.getApplicationLabel(info);
            return label != null ? label.toString() : packageName;
        } catch (PackageManager.NameNotFoundException ignored) {
            return packageName;
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/restrictions/DevicePolicyHelper.java',
    language: 'java',
    category: 'Java Source',
    description: 'Optional helper distinguishing Device Admin vs legitimate Device Owner provisioning for Lock Task Mode.',
    content: `package com.studycore.app.restrictions;

import android.app.Activity;
import android.app.admin.DevicePolicyManager;
import android.content.ComponentName;
import android.content.Context;

import com.studycore.app.receivers.StudyDeviceAdminReceiver;

public class DevicePolicyHelper {
    private final Context context;
    private final DevicePolicyManager dpm;
    private final ComponentName adminComponent;

    public DevicePolicyHelper(Context context) {
        this.context = context.getApplicationContext();
        this.dpm = (DevicePolicyManager) this.context.getSystemService(Context.DEVICE_POLICY_SERVICE);
        this.adminComponent = new ComponentName(this.context, StudyDeviceAdminReceiver.class);
    }

    public boolean isDeviceAdminActive() {
        return dpm != null && dpm.isAdminActive(adminComponent);
    }

    /**
     * Standard Device Admin alone CANNOT block other apps.
     * Genuine Lock Task allowlisting requires legitimate Device Owner provisioning.
     */
    public boolean isDeviceOwner() {
        return dpm != null && dpm.isDeviceOwnerApp(context.getPackageName());
    }

    public boolean startOptionalLockTask(Activity activity, String[] allowedPackages) {
        if (!isDeviceOwner() || dpm == null) return false;
        dpm.setLockTaskPackages(adminComponent, allowedPackages);
        activity.startLockTask();
        return true;
    }

    public void stopOptionalLockTask(Activity activity) {
        if (dpm == null) return;
        try {
            activity.stopLockTask();
        } catch (IllegalArgumentException ignored) {
            // Activity was not in lock task mode.
        }
    }

    public ComponentName getAdminComponent() {
        return adminComponent;
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/accessibility/FocusAccessibilityService.java',
    language: 'java',
    category: 'Java Source',
    description: 'Optional AccessibilityService detecting foreground package changes only — never reads screen content.',
    content: `package com.studycore.app.accessibility;

import android.accessibilityservice.AccessibilityService;
import android.view.accessibility.AccessibilityEvent;

import com.studycore.app.restrictions.AppRestrictionManager;

/**
 * Explicit opt-in AccessibilityService used strictly to observe TYPE_WINDOW_STATE_CHANGED
 * package names when Strict Focus Mode is active.
 *
 * Privacy guarantee: android:canRetrieveWindowContent="false" in accessibility_service_config.xml.
 */
public class FocusAccessibilityService extends AccessibilityService {
    private AppRestrictionManager restrictionManager;
    private String lastInterceptedPackage = "";
    private long lastInterceptedTimeMs = 0L;

    @Override
    public void onServiceConnected() {
        super.onServiceConnected();
        restrictionManager = new AppRestrictionManager(this);
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null || event.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            return;
        }
        CharSequence pkgSeq = event.getPackageName();
        if (pkgSeq == null) return;
        String pkg = pkgSeq.toString();

        if (restrictionManager == null) {
            restrictionManager = new AppRestrictionManager(this);
        }
        if (!restrictionManager.shouldBlockPackage(pkg)) {
            return;
        }

        long now = System.currentTimeMillis();
        if (pkg.equals(lastInterceptedPackage) && (now - lastInterceptedTimeMs) < 1200L) {
            return;
        }
        lastInterceptedPackage = pkg;
        lastInterceptedTimeMs = now;
        restrictionManager.interceptBlockedApp(pkg);
    }

    @Override
    public void onInterrupt() {
        // No persistent resources held.
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/timer/StudySessionManager.java',
    language: 'java',
    category: 'Java Source',
    description: 'Elapsed-time calculation and SQLite session persistence decoupled from Activity lifecycles.',
    content: `package com.studycore.app.timer;

import android.content.Context;
import android.os.SystemClock;

import com.studycore.app.database.StudyDatabaseHelper;
import com.studycore.app.models.StudySession;
import com.studycore.app.preferences.FocusPreferences;

public class StudySessionManager {
    private final FocusPreferences prefs;
    private final StudyDatabaseHelper db;

    public StudySessionManager(Context context) {
        Context app = context.getApplicationContext();
        this.prefs = new FocusPreferences(app);
        this.db = StudyDatabaseHelper.getInstance(app);
    }

    public long getCurrentElapsedMs() {
        long base = prefs.getAccumulatedMs();
        if (prefs.isRunning() && !prefs.isPaused() && prefs.getSegmentStartElapsedMs() > 0L) {
            long delta = Math.max(0L, SystemClock.elapsedRealtime() - prefs.getSegmentStartElapsedMs());
            return base + delta;
        }
        return base;
    }

    public long getCurrentPhaseRemainingSeconds() {
        if (StudySession.TYPE_STOPWATCH.equals(prefs.getTimerType())) {
            return getCurrentElapsedMs() / 1000L;
        }
        long phaseTotalSec = prefs.isBreakPhase() ? prefs.getBreakDurationSec() : prefs.getStudyDurationSec();
        return Math.max(0L, phaseTotalSec - (getCurrentElapsedMs() / 1000L));
    }

    public void persistFinishedSession(boolean completed) {
        long elapsedSec = getCurrentElapsedMs() / 1000L;
        long totalStudySec = prefs.isBreakPhase()
                ? prefs.getStudyDurationSec() * Math.max(1, prefs.getCurrentCycle())
                : elapsedSec + prefs.getStudyDurationSec() * Math.max(0, prefs.getCurrentCycle() - 1);

        if (totalStudySec >= 10L) {
            StudySession session = new StudySession();
            session.subjectId = prefs.getSubjectId();
            session.profileId = prefs.getProfileId();
            session.timerType = prefs.getTimerType();
            session.strictFocus = prefs.isStrictFocusActive();
            session.plannedDurationSec = prefs.getStudyDurationSec() * Math.max(1, prefs.getTargetCycles());
            session.actualDurationSec = totalStudySec;
            session.breakDurationSec = prefs.getLoggedBreakSec();
            session.completedCycles = prefs.getCurrentCycle();
            session.targetCycles = prefs.getTargetCycles();
            session.status = completed ? StudySession.STATUS_COMPLETED : StudySession.STATUS_INTERRUPTED;
            session.blockedAppTimeSec = prefs.getBlockedTimeSec();
            session.blockedAttempts = prefs.getBlockedAttempts();
            session.startedAtEpoch = prefs.getSessionStartEpoch() > 0L
                    ? prefs.getSessionStartEpoch()
                    : System.currentTimeMillis() - (totalStudySec * 1000L);
            session.endedAtEpoch = System.currentTimeMillis();
            db.insertSession(session);
        }
        prefs.clearSession();
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/services/FocusTimerService.java',
    language: 'java',
    category: 'Java Source',
    description: 'Foreground service running accurate elapsed-time ticking, break cycling, and optional UsageStats polling.',
    content: `package com.studycore.app.services;

import android.app.Service;
import android.content.Intent;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.SystemClock;

import com.studycore.app.models.StudySession;
import com.studycore.app.preferences.FocusPreferences;
import com.studycore.app.restrictions.AppRestrictionManager;
import com.studycore.app.restrictions.AppUsageTracker;
import com.studycore.app.timer.StudySessionManager;
import com.studycore.app.utils.Constants;
import com.studycore.app.utils.NotificationHelper;
import com.studycore.app.utils.TimeFormatter;

public class FocusTimerService extends Service {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private FocusPreferences prefs;
    private StudySessionManager sessionManager;
    private AppUsageTracker usageTracker;
    private AppRestrictionManager restrictionManager;
    private long lastPollMs = 0L;

    private final Runnable tickRunnable = new Runnable() {
        @Override
        public void run() {
            if (!prefs.isRunning()) {
                stopSelf();
                return;
            }
            updateNotificationAndBroadcast();
            maybePollUsageFallback();
            maybeAdvancePhase();
            handler.postDelayed(this, 1000L);
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        prefs = new FocusPreferences(this);
        sessionManager = new StudySessionManager(this);
        usageTracker = new AppUsageTracker(this);
        restrictionManager = new AppRestrictionManager(this);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : Constants.ACTION_RESUME;
        if (Constants.ACTION_START.equals(action) && intent != null) {
            long subjectId = intent.getLongExtra(Constants.EXTRA_SUBJECT_ID, 1L);
            long profileId = intent.getLongExtra(Constants.EXTRA_PROFILE_ID, 1L);
            String type = intent.getStringExtra(Constants.EXTRA_TIMER_TYPE);
            if (type == null) type = StudySession.TYPE_POMODORO;
            long studySec = intent.getLongExtra(Constants.EXTRA_STUDY_SEC, 50L * 60L);
            long breakSec = intent.getLongExtra(Constants.EXTRA_BREAK_SEC, 10L * 60L);
            int cycles = intent.getIntExtra(Constants.EXTRA_TARGET_CYCLES, 4);
            boolean strict = intent.getBooleanExtra(Constants.EXTRA_STRICT_MODE, true);

            prefs.saveSessionState(true, false, false, strict,
                    subjectId, profileId, type, studySec, breakSec, cycles, 1,
                    SystemClock.elapsedRealtime(), 0L, System.currentTimeMillis());
        } else if (Constants.ACTION_PAUSE.equals(action) && prefs.isRunning() && !prefs.isPaused()) {
            long elapsed = sessionManager.getCurrentElapsedMs();
            prefs.saveSessionState(true, true, prefs.isBreakPhase(), prefs.isStrictFocusActive(),
                    prefs.getSubjectId(), prefs.getProfileId(), prefs.getTimerType(),
                    prefs.getStudyDurationSec(), prefs.getBreakDurationSec(),
                    prefs.getTargetCycles(), prefs.getCurrentCycle(), 0L, elapsed,
                    prefs.getSessionStartEpoch());
        } else if (Constants.ACTION_RESUME.equals(action) && prefs.isRunning() && prefs.isPaused()) {
            prefs.saveSessionState(true, false, prefs.isBreakPhase(), prefs.isStrictFocusActive(),
                    prefs.getSubjectId(), prefs.getProfileId(), prefs.getTimerType(),
                    prefs.getStudyDurationSec(), prefs.getBreakDurationSec(),
                    prefs.getTargetCycles(), prefs.getCurrentCycle(),
                    SystemClock.elapsedRealtime(), prefs.getAccumulatedMs(),
                    prefs.getSessionStartEpoch());
        } else if (Constants.ACTION_SKIP_PHASE.equals(action) && prefs.isRunning()) {
            advancePhase();
        } else if (Constants.ACTION_STOP.equals(action)) {
            sessionManager.persistFinishedSession(false);
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
            return START_NOT_STICKY;
        }

        startForeground(
                Constants.NOTIFICATION_SESSION_ID,
                NotificationHelper.buildSessionNotification(this, "StudyCore Session Active", "Tracking study time offline")
        );
        handler.removeCallbacks(tickRunnable);
        handler.post(tickRunnable);
        return START_STICKY;
    }

    private void maybePollUsageFallback() {
        long now = SystemClock.elapsedRealtime();
        if (now - lastPollMs < 2500L) return;
        lastPollMs = now;
        if (!prefs.isStrictFocusActive() || prefs.isPaused() || prefs.isBreakPhase()) return;
        // Usage Access is only the fallback; avoid duplicate interceptions when Accessibility is active.
        if (usageTracker.isAccessibilityServiceEnabled()) return;
        String pkg = usageTracker.queryForegroundPackage(6000L);
        if (restrictionManager.shouldBlockPackage(pkg)) {
            restrictionManager.interceptBlockedApp(pkg);
        }
    }

    private void maybeAdvancePhase() {
        if (prefs.isPaused()) return;
        if (StudySession.TYPE_STOPWATCH.equals(prefs.getTimerType())) return;
        if (sessionManager.getCurrentPhaseRemainingSeconds() <= 0L) {
            advancePhase();
        }
    }

    private void advancePhase() {
        if (prefs.isBreakPhase()) {
            prefs.addLoggedBreakSeconds(prefs.getBreakDurationSec());
            int nextCycle = prefs.getCurrentCycle() + 1;
            if (nextCycle > prefs.getTargetCycles()) {
                sessionManager.persistFinishedSession(true);
                NotificationHelper.notifyCompletion(this, "Session Complete", "All study cycles finished and saved.");
                stopForeground(STOP_FOREGROUND_REMOVE);
                stopSelf();
                return;
            }
            prefs.saveSessionState(true, false, false, prefs.isStrictFocusActive(),
                    prefs.getSubjectId(), prefs.getProfileId(), prefs.getTimerType(),
                    prefs.getStudyDurationSec(), prefs.getBreakDurationSec(),
                    prefs.getTargetCycles(), nextCycle, SystemClock.elapsedRealtime(), 0L,
                    prefs.getSessionStartEpoch());
        } else if (StudySession.TYPE_POMODORO.equals(prefs.getTimerType()) && prefs.getBreakDurationSec() > 0L) {
            prefs.saveSessionState(true, false, true, prefs.isStrictFocusActive(),
                    prefs.getSubjectId(), prefs.getProfileId(), prefs.getTimerType(),
                    prefs.getStudyDurationSec(), prefs.getBreakDurationSec(),
                    prefs.getTargetCycles(), prefs.getCurrentCycle(), SystemClock.elapsedRealtime(), 0L,
                    prefs.getSessionStartEpoch());
            NotificationHelper.notifyCompletion(this, "Break Started", "Take a short break before the next cycle.");
        } else {
            sessionManager.persistFinishedSession(true);
            NotificationHelper.notifyCompletion(this, "Study Complete", "Session saved to your offline analytics.");
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
        }
    }

    private void updateNotificationAndBroadcast() {
        String clock = TimeFormatter.formatClock(sessionManager.getCurrentPhaseRemainingSeconds());
        String title = prefs.isBreakPhase() ? "Break · " + clock : (prefs.isStrictFocusActive() ? "Strict Focus · " + clock : "Study · " + clock);
        String body = prefs.isPaused() ? "Paused — tap to resume" : "Cycle " + prefs.getCurrentCycle() + " of " + prefs.getTargetCycles();
        startForeground(Constants.NOTIFICATION_SESSION_ID, NotificationHelper.buildSessionNotification(this, title, body));
        sendBroadcast(new Intent(Constants.ACTION_TIMER_TICK).setPackage(getPackageName()));
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacks(tickRunnable);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/receivers/BootReceiver.java',
    language: 'java',
    category: 'Java Source',
    description: 'Safely restores an active StudyCore foreground timer session after device reboot or app update.',
    content: `package com.studycore.app.receivers;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import com.studycore.app.preferences.FocusPreferences;
import com.studycore.app.services.FocusTimerService;
import com.studycore.app.utils.Constants;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (!Intent.ACTION_BOOT_COMPLETED.equals(action) && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            return;
        }
        FocusPreferences prefs = new FocusPreferences(context);
        if (!prefs.isRunning()) return;

        Intent serviceIntent = new Intent(context, FocusTimerService.class);
        serviceIntent.setAction(Constants.ACTION_RESUME);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(serviceIntent);
        } else {
            context.startService(serviceIntent);
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/receivers/SessionAlarmReceiver.java',
    language: 'java',
    category: 'Java Source',
    description: 'Posts scheduled study session reminder notifications offline.',
    content: `package com.studycore.app.receivers;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import com.studycore.app.utils.NotificationHelper;

public class SessionAlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        NotificationHelper.notifyCompletion(
                context,
                "Scheduled Study Session",
                "Open StudyCore to begin your planned focus block."
        );
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/receivers/StudyDeviceAdminReceiver.java',
    language: 'java',
    category: 'Java Source',
    description: 'Optional DeviceAdminReceiver used strictly when legitimate Device Owner Lock Task Mode is provisioned.',
    content: `package com.studycore.app.receivers;

import android.app.admin.DeviceAdminReceiver;
import android.content.Context;
import android.content.Intent;
import android.widget.Toast;

public class StudyDeviceAdminReceiver extends DeviceAdminReceiver {
    @Override
    public void onEnabled(Context context, Intent intent) {
        Toast.makeText(context, "StudyCore optional managed mode enabled.", Toast.LENGTH_SHORT).show();
    }

    @Override
    public void onDisabled(Context context, Intent intent) {
        Toast.makeText(context, "StudyCore optional managed mode disabled.", Toast.LENGTH_SHORT).show();
    }
}
`,
  },
];
