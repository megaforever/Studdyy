import type { AndroidFileEntry } from '../types';

export const JAVA_CORE_FILES: AndroidFileEntry[] = [
  {
    path: 'app/src/main/java/com/studycore/app/models/Subject.java',
    language: 'java',
    category: 'Java Source',
    description: 'Data model representing a study subject with custom icon, color, and daily goal.',
    content: `package com.studycore.app.models;

public class Subject {
    public long id;
    public String name;
    public String iconKey;
    public String colorHex;
    public int dailyGoalMinutes;
    public long totalFocusedSec;
    public long createdAt;

    public Subject(long id, String name, String iconKey, String colorHex, int dailyGoalMinutes, long createdAt) {
        this.id = id;
        this.name = name;
        this.iconKey = iconKey;
        this.colorHex = colorHex;
        this.dailyGoalMinutes = dailyGoalMinutes;
        this.createdAt = createdAt;
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/models/FocusProfile.java',
    language: 'java',
    category: 'Java Source',
    description: 'Configurable focus profile storing strictness rules and whitelisted package names.',
    content: `package com.studycore.app.models;

import java.util.HashSet;
import java.util.Set;

public class FocusProfile {
    public static final String MODE_DEEP_WORK = "DEEP_WORK";
    public static final String MODE_NORMAL_STUDY = "NORMAL_STUDY";
    public static final String MODE_READING = "READING";
    public static final String MODE_CUSTOM = "CUSTOM";

    public long id;
    public String name;
    public String mode;
    public boolean strictModeEnabled;
    public boolean requireExitConfirmation;
    public boolean muteDistractions;
    public Set<String> allowedPackages = new HashSet<>();

    public FocusProfile(long id, String name, String mode, boolean strictModeEnabled,
                        boolean requireExitConfirmation, boolean muteDistractions) {
        this.id = id;
        this.name = name;
        this.mode = mode;
        this.strictModeEnabled = strictModeEnabled;
        this.requireExitConfirmation = requireExitConfirmation;
        this.muteDistractions = muteDistractions;
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/models/StudySession.java',
    language: 'java',
    category: 'Java Source',
    description: 'Completed or interrupted study session record stored offline in SQLite.',
    content: `package com.studycore.app.models;

public class StudySession {
    public static final String TYPE_COUNTDOWN = "COUNTDOWN";
    public static final String TYPE_STOPWATCH = "STOPWATCH";
    public static final String TYPE_POMODORO = "POMODORO";

    public static final String STATUS_COMPLETED = "COMPLETED";
    public static final String STATUS_INTERRUPTED = "INTERRUPTED";

    public long id;
    public long subjectId;
    public String subjectName;
    public long profileId;
    public String timerType;
    public boolean strictFocus;
    public long plannedDurationSec;
    public long actualDurationSec;
    public long breakDurationSec;
    public int completedCycles;
    public int targetCycles;
    public String status;
    public long blockedAppTimeSec;
    public int blockedAttempts;
    public long startedAtEpoch;
    public long endedAtEpoch;
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/models/AppEntry.java',
    language: 'java',
    category: 'Java Source',
    description: 'Installed launchable application metadata for whitelist selection.',
    content: `package com.studycore.app.models;

import android.graphics.drawable.Drawable;

public class AppEntry {
    public final String packageName;
    public final String label;
    public final Drawable icon;
    public final boolean protectedEssential;
    public boolean allowed;

    public AppEntry(String packageName, String label, Drawable icon, boolean protectedEssential, boolean allowed) {
        this.packageName = packageName;
        this.label = label;
        this.icon = icon;
        this.protectedEssential = protectedEssential;
        this.allowed = allowed;
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/models/BlockedAttempt.java',
    language: 'java',
    category: 'Java Source',
    description: 'Audit entry logging observable launches of blocked apps during Strict Focus Mode.',
    content: `package com.studycore.app.models;

public class BlockedAttempt {
    public long id;
    public long sessionId;
    public String packageName;
    public String appLabel;
    public long timestamp;
    public long durationSec;
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/utils/Constants.java',
    language: 'java',
    category: 'Java Source',
    description: 'Shared intent actions, notification IDs, and protected essential package constants.',
    content: `package com.studycore.app.utils;

import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

public final class Constants {
    private Constants() {}

    public static final String CHANNEL_SESSION_ID = "studycore_active_session";
    public static final String CHANNEL_ALERTS_ID = "studycore_session_alerts";
    public static final int NOTIFICATION_SESSION_ID = 1001;
    public static final int NOTIFICATION_COMPLETE_ID = 1002;
    public static final int NOTIFICATION_REMINDER_ID = 1003;

    public static final String ACTION_START = "com.studycore.app.action.START";
    public static final String ACTION_PAUSE = "com.studycore.app.action.PAUSE";
    public static final String ACTION_RESUME = "com.studycore.app.action.RESUME";
    public static final String ACTION_SKIP_PHASE = "com.studycore.app.action.SKIP_PHASE";
    public static final String ACTION_STOP = "com.studycore.app.action.STOP";
    public static final String ACTION_TIMER_TICK = "com.studycore.app.action.TIMER_TICK";

    public static final String EXTRA_SUBJECT_ID = "extra_subject_id";
    public static final String EXTRA_PROFILE_ID = "extra_profile_id";
    public static final String EXTRA_TIMER_TYPE = "extra_timer_type";
    public static final String EXTRA_STUDY_SEC = "extra_study_sec";
    public static final String EXTRA_BREAK_SEC = "extra_break_sec";
    public static final String EXTRA_TARGET_CYCLES = "extra_target_cycles";
    public static final String EXTRA_STRICT_MODE = "extra_strict_mode";
    public static final String EXTRA_BLOCKED_PACKAGE = "extra_blocked_package";
    public static final String EXTRA_BLOCKED_LABEL = "extra_blocked_label";

    /**
     * Essential system and emergency packages that StudyCore never blocks.
     */
    public static final Set<String> PROTECTED_PACKAGES = Collections.unmodifiableSet(
            new HashSet<>(Arrays.asList(
                    "com.studycore.app",
                    "com.studycore.app.debug",
                    "com.android.dialer",
                    "com.google.android.dialer",
                    "com.samsung.android.dialer",
                    "com.android.server.telecom",
                    "com.android.emergency",
                    "com.android.deskclock",
                    "com.google.android.deskclock",
                    "com.sec.android.app.clockpackage",
                    "com.android.calculator2",
                    "com.google.android.calculator",
                    "com.android.calendar",
                    "com.google.android.calendar",
                    "com.android.settings",
                    "com.android.systemui"
            ))
    );
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/utils/TimeFormatter.java',
    language: 'java',
    category: 'Java Source',
    description: 'Utility formatter for monospace timers and readable duration labels.',
    content: `package com.studycore.app.utils;

import java.util.Locale;

public final class TimeFormatter {
    private TimeFormatter() {}

    public static String formatClock(long totalSeconds) {
        long clamped = Math.max(0, totalSeconds);
        long hours = clamped / 3600;
        long minutes = (clamped % 3600) / 60;
        long seconds = clamped % 60;
        if (hours > 0) {
            return String.format(Locale.US, "%d:%02d:%02d", hours, minutes, seconds);
        }
        return String.format(Locale.US, "%02d:%02d", minutes, seconds);
    }

    public static String formatDurationShort(long totalSeconds) {
        long minutes = Math.max(0, totalSeconds) / 60;
        long hours = minutes / 60;
        long rem = minutes % 60;
        if (hours > 0) {
            return hours + "h " + rem + "m";
        }
        return minutes + "m";
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/utils/MotivationProvider.java',
    language: 'java',
    category: 'Java Source',
    description: 'Offline pool of calm focus prompts displayed on the restriction screen.',
    content: `package com.studycore.app.utils;

public final class MotivationProvider {
    private static final String[] QUOTES = new String[] {
            "Stay with the problem a little longer than your impulse to switch away.",
            "Consistency beats intensity. One uninterrupted block builds real momentum.",
            "This app will still be there when your session ends.",
            "Deep focus is a skill you strengthen every time you choose not to check.",
            "Protect this window of attention. Your future self gets the result.",
            "Quiet notifications, clear head, steady progress."
    };

    private MotivationProvider() {}

    public static String pickMessage(int seed) {
        int index = Math.abs(seed) % QUOTES.length;
        return QUOTES[index];
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/preferences/FocusPreferences.java',
    language: 'java',
    category: 'Java Source',
    description: 'SharedPreferences persistence layer for active timer state using SystemClock.elapsedRealtime().',
    content: `package com.studycore.app.preferences;

import android.content.Context;
import android.content.SharedPreferences;

public class FocusPreferences {
    private static final String PREF_NAME = "studycore_runtime";

    private static final String KEY_RUNNING = "is_running";
    private static final String KEY_PAUSED = "is_paused";
    private static final String KEY_BREAK = "is_break_phase";
    private static final String KEY_STRICT = "strict_focus_active";
    private static final String KEY_SUBJECT_ID = "subject_id";
    private static final String KEY_PROFILE_ID = "profile_id";
    private static final String KEY_TIMER_TYPE = "timer_type";
    private static final String KEY_STUDY_SEC = "study_duration_sec";
    private static final String KEY_BREAK_SEC = "break_duration_sec";
    private static final String KEY_TARGET_CYCLES = "target_cycles";
    private static final String KEY_CURRENT_CYCLE = "current_cycle";
    private static final String KEY_SEGMENT_START_ELAPSED = "segment_start_elapsed_ms";
    private static final String KEY_ACCUMULATED_MS = "accumulated_ms";
    private static final String KEY_SESSION_START_EPOCH = "session_start_epoch";
    private static final String KEY_LOGGED_BREAK_SEC = "logged_break_sec";
    private static final String KEY_BLOCKED_ATTEMPTS = "blocked_attempts";
    private static final String KEY_BLOCKED_TIME_SEC = "blocked_time_sec";
    private static final String KEY_DAILY_TARGET_MIN = "daily_target_min";
    private static final String KEY_SOUND_ENABLED = "sound_enabled";
    private static final String KEY_VIBRATION_ENABLED = "vibration_enabled";

    private final SharedPreferences prefs;

    public FocusPreferences(Context context) {
        this.prefs = context.getApplicationContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
    }

    public SharedPreferences raw() {
        return prefs;
    }

    public boolean isRunning() { return prefs.getBoolean(KEY_RUNNING, false); }
    public boolean isPaused() { return prefs.getBoolean(KEY_PAUSED, false); }
    public boolean isBreakPhase() { return prefs.getBoolean(KEY_BREAK, false); }
    public boolean isStrictFocusActive() { return prefs.getBoolean(KEY_STRICT, false); }
    public long getSubjectId() { return prefs.getLong(KEY_SUBJECT_ID, 1L); }
    public long getProfileId() { return prefs.getLong(KEY_PROFILE_ID, 1L); }
    public String getTimerType() { return prefs.getString(KEY_TIMER_TYPE, "POMODORO"); }
    public long getStudyDurationSec() { return prefs.getLong(KEY_STUDY_SEC, 50L * 60L); }
    public long getBreakDurationSec() { return prefs.getLong(KEY_BREAK_SEC, 10L * 60L); }
    public int getTargetCycles() { return prefs.getInt(KEY_TARGET_CYCLES, 4); }
    public int getCurrentCycle() { return prefs.getInt(KEY_CURRENT_CYCLE, 1); }
    public long getSegmentStartElapsedMs() { return prefs.getLong(KEY_SEGMENT_START_ELAPSED, 0L); }
    public long getAccumulatedMs() { return prefs.getLong(KEY_ACCUMULATED_MS, 0L); }
    public long getSessionStartEpoch() { return prefs.getLong(KEY_SESSION_START_EPOCH, 0L); }
    public long getLoggedBreakSec() { return prefs.getLong(KEY_LOGGED_BREAK_SEC, 0L); }
    public int getBlockedAttempts() { return prefs.getInt(KEY_BLOCKED_ATTEMPTS, 0); }
    public long getBlockedTimeSec() { return prefs.getLong(KEY_BLOCKED_TIME_SEC, 0L); }
    public int getDailyTargetMinutes() { return prefs.getInt(KEY_DAILY_TARGET_MIN, 180); }
    public boolean isSoundEnabled() { return prefs.getBoolean(KEY_SOUND_ENABLED, true); }
    public boolean isVibrationEnabled() { return prefs.getBoolean(KEY_VIBRATION_ENABLED, true); }

    public void saveSessionState(boolean running, boolean paused, boolean breakPhase, boolean strict,
                                 long subjectId, long profileId, String timerType, long studySec,
                                 long breakSec, int targetCycles, int currentCycle,
                                 long segmentStartElapsedMs, long accumulatedMs, long startEpoch) {
        prefs.edit()
                .putBoolean(KEY_RUNNING, running)
                .putBoolean(KEY_PAUSED, paused)
                .putBoolean(KEY_BREAK, breakPhase)
                .putBoolean(KEY_STRICT, strict)
                .putLong(KEY_SUBJECT_ID, subjectId)
                .putLong(KEY_PROFILE_ID, profileId)
                .putString(KEY_TIMER_TYPE, timerType)
                .putLong(KEY_STUDY_SEC, studySec)
                .putLong(KEY_BREAK_SEC, breakSec)
                .putInt(KEY_TARGET_CYCLES, targetCycles)
                .putInt(KEY_CURRENT_CYCLE, currentCycle)
                .putLong(KEY_SEGMENT_START_ELAPSED, segmentStartElapsedMs)
                .putLong(KEY_ACCUMULATED_MS, accumulatedMs)
                .putLong(KEY_SESSION_START_EPOCH, startEpoch)
                .apply();
    }

    public void incrementBlockedAttempt(long extraSeconds) {
        prefs.edit()
                .putInt(KEY_BLOCKED_ATTEMPTS, getBlockedAttempts() + 1)
                .putLong(KEY_BLOCKED_TIME_SEC, getBlockedTimeSec() + Math.max(0L, extraSeconds))
                .apply();
    }

    public void addLoggedBreakSeconds(long seconds) {
        prefs.edit().putLong(KEY_LOGGED_BREAK_SEC, getLoggedBreakSec() + Math.max(0L, seconds)).apply();
    }

    public void setDailyTargetMinutes(int minutes) {
        prefs.edit().putInt(KEY_DAILY_TARGET_MIN, Math.max(15, minutes)).apply();
    }

    public void setSoundEnabled(boolean enabled) {
        prefs.edit().putBoolean(KEY_SOUND_ENABLED, enabled).apply();
    }

    public void setVibrationEnabled(boolean enabled) {
        prefs.edit().putBoolean(KEY_VIBRATION_ENABLED, enabled).apply();
    }

    public void clearSession() {
        prefs.edit()
                .putBoolean(KEY_RUNNING, false)
                .putBoolean(KEY_PAUSED, false)
                .putBoolean(KEY_BREAK, false)
                .putBoolean(KEY_STRICT, false)
                .putLong(KEY_SEGMENT_START_ELAPSED, 0L)
                .putLong(KEY_ACCUMULATED_MS, 0L)
                .putLong(KEY_SESSION_START_EPOCH, 0L)
                .putLong(KEY_LOGGED_BREAK_SEC, 0L)
                .putInt(KEY_BLOCKED_ATTEMPTS, 0)
                .putLong(KEY_BLOCKED_TIME_SEC, 0L)
                .apply();
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/database/StudyDatabaseHelper.java',
    language: 'java',
    category: 'Java Source',
    description: 'SQLite persistence layer managing subjects, profiles, whitelists, study sessions, and blocked attempts.',
    content: `package com.studycore.app.database;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

import com.studycore.app.models.FocusProfile;
import com.studycore.app.models.StudySession;
import com.studycore.app.models.Subject;
import com.studycore.app.utils.Constants;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class StudyDatabaseHelper extends SQLiteOpenHelper {
    public static final String DB_NAME = "studycore.db";
    public static final int DB_VERSION = 1;

    private static volatile StudyDatabaseHelper instance;

    public static synchronized StudyDatabaseHelper getInstance(Context context) {
        if (instance == null) {
            instance = new StudyDatabaseHelper(context.getApplicationContext());
        }
        return instance;
    }

    private StudyDatabaseHelper(Context context) {
        super(context, DB_NAME, null, DB_VERSION);
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE subjects (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "name TEXT NOT NULL," +
                "icon_key TEXT NOT NULL," +
                "color_hex TEXT NOT NULL," +
                "daily_goal_min INTEGER NOT NULL DEFAULT 45," +
                "created_at INTEGER NOT NULL)");

        db.execSQL("CREATE TABLE profiles (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "name TEXT NOT NULL," +
                "mode TEXT NOT NULL," +
                "strict_enabled INTEGER NOT NULL DEFAULT 1," +
                "require_exit_confirm INTEGER NOT NULL DEFAULT 1," +
                "mute_distractions INTEGER NOT NULL DEFAULT 1)");

        db.execSQL("CREATE TABLE profile_apps (" +
                "profile_id INTEGER NOT NULL," +
                "package_name TEXT NOT NULL," +
                "PRIMARY KEY (profile_id, package_name))");

        db.execSQL("CREATE TABLE sessions (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "subject_id INTEGER NOT NULL," +
                "profile_id INTEGER NOT NULL," +
                "timer_type TEXT NOT NULL," +
                "strict_focus INTEGER NOT NULL DEFAULT 0," +
                "planned_sec INTEGER NOT NULL," +
                "actual_sec INTEGER NOT NULL," +
                "break_sec INTEGER NOT NULL DEFAULT 0," +
                "completed_cycles INTEGER NOT NULL DEFAULT 1," +
                "target_cycles INTEGER NOT NULL DEFAULT 1," +
                "status TEXT NOT NULL," +
                "blocked_time_sec INTEGER NOT NULL DEFAULT 0," +
                "blocked_attempts INTEGER NOT NULL DEFAULT 0," +
                "started_at INTEGER NOT NULL," +
                "ended_at INTEGER NOT NULL)");

        db.execSQL("CREATE TABLE blocked_attempts (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "session_id INTEGER NOT NULL," +
                "package_name TEXT NOT NULL," +
                "app_label TEXT NOT NULL," +
                "timestamp INTEGER NOT NULL," +
                "duration_sec INTEGER NOT NULL DEFAULT 0)");

        seedDefaults(db);
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        // Non-destructive future schema migrations belong here.
    }

    private void seedDefaults(SQLiteDatabase db) {
        long now = System.currentTimeMillis();
        insertSubjectRaw(db, "Mathematics", "calculator", "#5B8CFF", 60, now);
        insertSubjectRaw(db, "Science", "flask", "#8B6CFF", 45, now);
        insertSubjectRaw(db, "English", "book", "#38BDF8", 35, now);
        insertSubjectRaw(db, "Social Studies", "globe", "#34D399", 30, now);
        insertSubjectRaw(db, "Computer Science", "code", "#A78BFA", 60, now);
        insertSubjectRaw(db, "Other", "layers", "#94A3B8", 20, now);

        long deepId = insertProfileRaw(db, "Deep Work", FocusProfile.MODE_DEEP_WORK, true, true, true);
        long normalId = insertProfileRaw(db, "Normal Study", FocusProfile.MODE_NORMAL_STUDY, true, false, false);
        long readingId = insertProfileRaw(db, "Reading", FocusProfile.MODE_READING, true, true, true);
        long customId = insertProfileRaw(db, "Custom", FocusProfile.MODE_CUSTOM, false, false, false);

        for (String pkg : Constants.PROTECTED_PACKAGES) {
            allowPackageRaw(db, deepId, pkg);
            allowPackageRaw(db, normalId, pkg);
            allowPackageRaw(db, readingId, pkg);
            allowPackageRaw(db, customId, pkg);
        }
    }

    private void insertSubjectRaw(SQLiteDatabase db, String name, String icon, String color, int goalMin, long now) {
        ContentValues cv = new ContentValues();
        cv.put("name", name);
        cv.put("icon_key", icon);
        cv.put("color_hex", color);
        cv.put("daily_goal_min", goalMin);
        cv.put("created_at", now);
        db.insert("subjects", null, cv);
    }

    private long insertProfileRaw(SQLiteDatabase db, String name, String mode, boolean strict, boolean confirm, boolean mute) {
        ContentValues cv = new ContentValues();
        cv.put("name", name);
        cv.put("mode", mode);
        cv.put("strict_enabled", strict ? 1 : 0);
        cv.put("require_exit_confirm", confirm ? 1 : 0);
        cv.put("mute_distractions", mute ? 1 : 0);
        return db.insert("profiles", null, cv);
    }

    private void allowPackageRaw(SQLiteDatabase db, long profileId, String pkg) {
        ContentValues cv = new ContentValues();
        cv.put("profile_id", profileId);
        cv.put("package_name", pkg);
        db.insertWithOnConflict("profile_apps", null, cv, SQLiteDatabase.CONFLICT_IGNORE);
    }

    public List<Subject> getAllSubjects() {
        List<Subject> list = new ArrayList<>();
        SQLiteDatabase db = getReadableDatabase();
        Cursor c = db.rawQuery(
                "SELECT s.id, s.name, s.icon_key, s.color_hex, s.daily_goal_min, s.created_at, " +
                        "COALESCE(SUM(sess.actual_sec), 0) AS total_sec " +
                        "FROM subjects s LEFT JOIN sessions sess ON s.id = sess.subject_id " +
                        "GROUP BY s.id ORDER BY s.id ASC", null);
        try {
            while (c.moveToNext()) {
                Subject subject = new Subject(
                        c.getLong(0), c.getString(1), c.getString(2),
                        c.getString(3), c.getInt(4), c.getLong(5));
                subject.totalFocusedSec = c.getLong(6);
                list.add(subject);
            }
        } finally {
            c.close();
        }
        return list;
    }

    public Subject getSubjectById(long id) {
        for (Subject s : getAllSubjects()) {
            if (s.id == id) return s;
        }
        return null;
    }

    public long insertSubject(String name, String iconKey, String colorHex, int dailyGoalMin) {
        ContentValues cv = new ContentValues();
        cv.put("name", name);
        cv.put("icon_key", iconKey);
        cv.put("color_hex", colorHex);
        cv.put("daily_goal_min", dailyGoalMin);
        cv.put("created_at", System.currentTimeMillis());
        return getWritableDatabase().insert("subjects", null, cv);
    }

    public List<FocusProfile> getAllProfiles() {
        List<FocusProfile> list = new ArrayList<>();
        SQLiteDatabase db = getReadableDatabase();
        Cursor c = db.rawQuery("SELECT id, name, mode, strict_enabled, require_exit_confirm, mute_distractions FROM profiles ORDER BY id ASC", null);
        try {
            while (c.moveToNext()) {
                FocusProfile p = new FocusProfile(
                        c.getLong(0), c.getString(1), c.getString(2),
                        c.getInt(3) == 1, c.getInt(4) == 1, c.getInt(5) == 1);
                p.allowedPackages = getAllowedPackages(p.id);
                list.add(p);
            }
        } finally {
            c.close();
        }
        return list;
    }

    public FocusProfile getProfileById(long id) {
        for (FocusProfile p : getAllProfiles()) {
            if (p.id == id) return p;
        }
        return null;
    }

    public void updateProfile(FocusProfile profile) {
        ContentValues cv = new ContentValues();
        cv.put("name", profile.name);
        cv.put("strict_enabled", profile.strictModeEnabled ? 1 : 0);
        cv.put("require_exit_confirm", profile.requireExitConfirmation ? 1 : 0);
        cv.put("mute_distractions", profile.muteDistractions ? 1 : 0);
        getWritableDatabase().update("profiles", cv, "id = ?", new String[]{String.valueOf(profile.id)});
    }

    public Set<String> getAllowedPackages(long profileId) {
        Set<String> set = new HashSet<>(Constants.PROTECTED_PACKAGES);
        Cursor c = getReadableDatabase().rawQuery(
                "SELECT package_name FROM profile_apps WHERE profile_id = ?",
                new String[]{String.valueOf(profileId)});
        try {
            while (c.moveToNext()) {
                set.add(c.getString(0));
            }
        } finally {
            c.close();
        }
        return set;
    }

    public void replaceAllowedPackages(long profileId, Set<String> allowed) {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            db.delete("profile_apps", "profile_id = ?", new String[]{String.valueOf(profileId)});
            Set<String> merged = new HashSet<>(Constants.PROTECTED_PACKAGES);
            merged.addAll(allowed);
            for (String pkg : merged) {
                allowPackageRaw(db, profileId, pkg);
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }

    public long insertSession(StudySession session) {
        ContentValues cv = new ContentValues();
        cv.put("subject_id", session.subjectId);
        cv.put("profile_id", session.profileId);
        cv.put("timer_type", session.timerType);
        cv.put("strict_focus", session.strictFocus ? 1 : 0);
        cv.put("planned_sec", session.plannedDurationSec);
        cv.put("actual_sec", session.actualDurationSec);
        cv.put("break_sec", session.breakDurationSec);
        cv.put("completed_cycles", session.completedCycles);
        cv.put("target_cycles", session.targetCycles);
        cv.put("status", session.status);
        cv.put("blocked_time_sec", session.blockedAppTimeSec);
        cv.put("blocked_attempts", session.blockedAttempts);
        cv.put("started_at", session.startedAtEpoch);
        cv.put("ended_at", session.endedAtEpoch);
        return getWritableDatabase().insert("sessions", null, cv);
    }

    public void logBlockedAttempt(long sessionId, String pkg, String label, long durationSec) {
        ContentValues cv = new ContentValues();
        cv.put("session_id", sessionId);
        cv.put("package_name", pkg);
        cv.put("app_label", label);
        cv.put("timestamp", System.currentTimeMillis());
        cv.put("duration_sec", durationSec);
        getWritableDatabase().insert("blocked_attempts", null, cv);
    }

    public List<StudySession> getRecentSessions(int limit) {
        List<StudySession> list = new ArrayList<>();
        Cursor c = getReadableDatabase().rawQuery(
                "SELECT sess.id, sess.subject_id, s.name, sess.profile_id, sess.timer_type, sess.strict_focus, " +
                        "sess.planned_sec, sess.actual_sec, sess.break_sec, sess.completed_cycles, sess.target_cycles, " +
                        "sess.status, sess.blocked_time_sec, sess.blocked_attempts, sess.started_at, sess.ended_at " +
                        "FROM sessions sess LEFT JOIN subjects s ON sess.subject_id = s.id " +
                        "ORDER BY sess.started_at DESC LIMIT ?",
                new String[]{String.valueOf(limit)});
        try {
            while (c.moveToNext()) {
                StudySession item = new StudySession();
                item.id = c.getLong(0);
                item.subjectId = c.getLong(1);
                item.subjectName = c.getString(2) != null ? c.getString(2) : "Study";
                item.profileId = c.getLong(3);
                item.timerType = c.getString(4);
                item.strictFocus = c.getInt(5) == 1;
                item.plannedDurationSec = c.getLong(6);
                item.actualDurationSec = c.getLong(7);
                item.breakDurationSec = c.getLong(8);
                item.completedCycles = c.getInt(9);
                item.targetCycles = c.getInt(10);
                item.status = c.getString(11);
                item.blockedAppTimeSec = c.getLong(12);
                item.blockedAttempts = c.getInt(13);
                item.startedAtEpoch = c.getLong(14);
                item.endedAtEpoch = c.getLong(15);
                list.add(item);
            }
        } finally {
            c.close();
        }
        return list;
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/analytics/StatisticsManager.java',
    language: 'java',
    category: 'Java Source',
    description: 'Offline analytics engine computing daily, weekly, monthly, streak, and completion metrics from SQLite.',
    content: `package com.studycore.app.analytics;

import android.content.Context;

import com.studycore.app.database.StudyDatabaseHelper;
import com.studycore.app.models.StudySession;

import java.util.Calendar;
import java.util.List;

public class StatisticsManager {
    private final StudyDatabaseHelper db;

    public StatisticsManager(Context context) {
        this.db = StudyDatabaseHelper.getInstance(context);
    }

    public long getTodayFocusedSeconds() {
        long startOfDay = startOfDayEpoch(0);
        long total = 0;
        for (StudySession s : db.getRecentSessions(500)) {
            if (s.startedAtEpoch >= startOfDay) {
                total += s.actualDurationSec;
            }
        }
        return total;
    }

    public int[] getLast7DaysMinutes() {
        int[] minutes = new int[7];
        long todayStart = startOfDayEpoch(0);
        long dayMs = 86400000L;
        for (StudySession s : db.getRecentSessions(500)) {
            long diff = todayStart - s.startedAtEpoch;
            int idx;
            if (s.startedAtEpoch >= todayStart) {
                idx = 6;
            } else {
                int daysAgo = (int) (diff / dayMs) + 1;
                idx = 6 - daysAgo;
            }
            if (idx >= 0 && idx < 7) {
                minutes[idx] += (int) (s.actualDurationSec / 60L);
            }
        }
        return minutes;
    }

    public int getCurrentStreakDays() {
        int streak = 0;
        List<StudySession> sessions = db.getRecentSessions(500);
        long dayMs = 86400000L;
        for (int daysAgo = 0; daysAgo < 60; daysAgo++) {
            long from = startOfDayEpoch(daysAgo);
            long to = from + dayMs;
            boolean studied = false;
            for (StudySession s : sessions) {
                if (s.startedAtEpoch >= from && s.startedAtEpoch < to && s.actualDurationSec >= 60) {
                    studied = true;
                    break;
                }
            }
            if (studied) {
                streak++;
            } else if (daysAgo > 0) {
                break;
            }
        }
        return streak;
    }

    public int getCompletionRatePercent() {
        List<StudySession> sessions = db.getRecentSessions(500);
        if (sessions.isEmpty()) return 0;
        int completed = 0;
        for (StudySession s : sessions) {
            if (StudySession.STATUS_COMPLETED.equals(s.status)) {
                completed++;
            }
        }
        return Math.round((completed * 100f) / sessions.size());
    }

    private long startOfDayEpoch(int daysAgo) {
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        cal.add(Calendar.DAY_OF_YEAR, -daysAgo);
        return cal.getTimeInMillis();
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/analytics/CircularProgressView.java',
    language: 'java',
    category: 'Java Source',
    description: 'Native Android Canvas circular progress ring used in the dashboard and Focus Mode timer.',
    content: `package com.studycore.app.analytics;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.util.AttributeSet;
import android.view.View;

public class CircularProgressView extends View {
    private final Paint trackPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint progressPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF arcBounds = new RectF();
    private float progress = 0f;

    public CircularProgressView(Context context) {
        super(context);
        init();
    }

    public CircularProgressView(Context context, AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    private void init() {
        float stroke = getResources().getDisplayMetrics().density * 10f;
        trackPaint.setStyle(Paint.Style.STROKE);
        trackPaint.setStrokeWidth(stroke);
        trackPaint.setColor(0xFF1F2533);

        progressPaint.setStyle(Paint.Style.STROKE);
        progressPaint.setStrokeWidth(stroke);
        progressPaint.setStrokeCap(Paint.Cap.ROUND);
        progressPaint.setColor(0xFF5B8CFF);
    }

    public void setProgress(float value) {
        this.progress = Math.max(0f, Math.min(1f, value));
        invalidate();
    }

    public void setAccentColor(int color) {
        progressPaint.setColor(color);
        invalidate();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        float pad = trackPaint.getStrokeWidth();
        arcBounds.set(pad, pad, getWidth() - pad, getHeight() - pad);
        canvas.drawArc(arcBounds, 0f, 360f, false, trackPaint);
        canvas.drawArc(arcBounds, -90f, progress * 360f, false, progressPaint);
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/analytics/WeeklyBarChartView.java',
    language: 'java',
    category: 'Java Source',
    description: 'Native Canvas bar chart rendering 7-day study duration completely offline.',
    content: `package com.studycore.app.analytics;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.util.AttributeSet;
import android.view.View;

public class WeeklyBarChartView extends View {
    private final Paint barPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint trackPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF rect = new RectF();
    private int[] values = new int[]{0, 0, 0, 0, 0, 0, 0};

    public WeeklyBarChartView(Context context) {
        super(context);
        init();
    }

    public WeeklyBarChartView(Context context, AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    private void init() {
        barPaint.setColor(0xFF5B8CFF);
        trackPaint.setColor(0xFF1A1F2B);
    }

    public void setValues(int[] minutes) {
        if (minutes != null && minutes.length == 7) {
            this.values = minutes;
            invalidate();
        }
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        int maxVal = 60;
        for (int v : values) {
            if (v > maxVal) maxVal = v;
        }
        float slotWidth = getWidth() / 7f;
        float barWidth = slotWidth * 0.56f;
        float radius = 10f;
        for (int i = 0; i < 7; i++) {
            float left = i * slotWidth + (slotWidth - barWidth) / 2f;
            float right = left + barWidth;
            rect.set(left, 8f, right, getHeight() - 8f);
            canvas.drawRoundRect(rect, radius, radius, trackPaint);

            float ratio = values[i] / (float) maxVal;
            float top = (getHeight() - 8f) - Math.max(ratio, 0.04f) * (getHeight() - 16f);
            rect.set(left, top, right, getHeight() - 8f);
            canvas.drawRoundRect(rect, radius, radius, barPaint);
        }
    }
}
`,
  },
];
