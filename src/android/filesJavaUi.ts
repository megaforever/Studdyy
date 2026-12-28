import type { AndroidFileEntry } from '../types';

export const JAVA_UI_FILES: AndroidFileEntry[] = [
  {
    path: 'app/src/main/java/com/studycore/app/adapters/SessionAdapter.java',
    language: 'java',
    category: 'Java Source',
    description: 'BaseAdapter displaying completed and interrupted study sessions.',
    content: `package com.studycore.app.adapters;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.BaseAdapter;
import android.widget.TextView;

import com.studycore.app.R;
import com.studycore.app.models.StudySession;
import com.studycore.app.utils.TimeFormatter;

import java.util.List;

public class SessionAdapter extends BaseAdapter {
    private final LayoutInflater inflater;
    private final List<StudySession> items;

    public SessionAdapter(Context context, List<StudySession> items) {
        this.inflater = LayoutInflater.from(context);
        this.items = items;
    }

    @Override
    public int getCount() { return items.size(); }

    @Override
    public StudySession getItem(int position) { return items.get(position); }

    @Override
    public long getItemId(int position) { return items.get(position).id; }

    @Override
    public View getView(int position, View convertView, ViewGroup parent) {
        View row = convertView != null ? convertView : inflater.inflate(R.layout.item_session_row, parent, false);
        StudySession s = getItem(position);
        TextView subject = row.findViewById(R.id.tv_session_subject);
        TextView meta = row.findViewById(R.id.tv_session_meta);
        TextView duration = row.findViewById(R.id.tv_session_duration);

        subject.setText(s.subjectName);
        String modeLabel = s.strictFocus ? "Strict Focus" : "Normal";
        meta.setText(modeLabel + " · " + s.status + " · " + s.blockedAttempts + " blocked");
        duration.setText(TimeFormatter.formatDurationShort(s.actualDurationSec));
        return row;
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/adapters/AppInfoAdapter.java',
    language: 'java',
    category: 'Java Source',
    description: 'BaseAdapter listing launchable apps with protected essential enforcement.',
    content: `package com.studycore.app.adapters;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.BaseAdapter;
import android.widget.CheckBox;
import android.widget.TextView;

import com.studycore.app.R;
import com.studycore.app.models.AppEntry;

import java.util.List;

public class AppInfoAdapter extends BaseAdapter {
    private final LayoutInflater inflater;
    private final List<AppEntry> items;

    public AppInfoAdapter(Context context, List<AppEntry> items) {
        this.inflater = LayoutInflater.from(context);
        this.items = items;
    }

    @Override
    public int getCount() { return items.size(); }

    @Override
    public AppEntry getItem(int position) { return items.get(position); }

    @Override
    public long getItemId(int position) { return position; }

    @Override
    public View getView(int position, View convertView, ViewGroup parent) {
        View row = convertView != null ? convertView : inflater.inflate(R.layout.item_app_row, parent, false);
        AppEntry app = getItem(position);
        TextView name = row.findViewById(R.id.tv_app_name);
        TextView pkg = row.findViewById(R.id.tv_app_package);
        CheckBox check = row.findViewById(R.id.cb_allowed);

        name.setText(app.protectedEssential ? app.label + " (Essential)" : app.label);
        pkg.setText(app.packageName);
        check.setOnCheckedChangeListener(null);
        check.setChecked(app.protectedEssential || app.allowed);
        check.setEnabled(!app.protectedEssential);
        check.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (!app.protectedEssential) {
                app.allowed = isChecked;
            }
        });
        return row;
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/activities/MainActivity.java',
    language: 'java',
    category: 'Java Source',
    description: 'Primary entry point rendering the 4-tab StudyCore interface (Home, Statistics, Subjects, Settings) natively.',
    content: `package com.studycore.app.activities;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.ScrollView;
import android.widget.TextView;

import com.studycore.app.R;
import com.studycore.app.adapters.SessionAdapter;
import com.studycore.app.analytics.StatisticsManager;
import com.studycore.app.analytics.WeeklyBarChartView;
import com.studycore.app.database.StudyDatabaseHelper;
import com.studycore.app.models.FocusProfile;
import com.studycore.app.models.StudySession;
import com.studycore.app.models.Subject;
import com.studycore.app.preferences.FocusPreferences;
import com.studycore.app.services.FocusTimerService;
import com.studycore.app.utils.Constants;
import com.studycore.app.utils.TimeFormatter;

import java.util.List;

public class MainActivity extends Activity {
    private FrameLayout contentContainer;
    private StudyDatabaseHelper db;
    private StatisticsManager stats;
    private FocusPreferences prefs;
    private int activeTab = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        db = StudyDatabaseHelper.getInstance(this);
        stats = new StatisticsManager(this);
        prefs = new FocusPreferences(this);
        contentContainer = findViewById(R.id.content_container);

        findViewById(R.id.nav_home).setOnClickListener(v -> selectTab(0));
        findViewById(R.id.nav_statistics).setOnClickListener(v -> selectTab(1));
        findViewById(R.id.nav_subjects).setOnClickListener(v -> selectTab(2));
        findViewById(R.id.nav_settings).setOnClickListener(v -> selectTab(3));

        selectTab(0);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (prefs.isRunning()) {
            startActivity(new Intent(this, FocusModeActivity.class));
        } else {
            selectTab(activeTab);
        }
    }

    private void selectTab(int tab) {
        activeTab = tab;
        updateNavTint(R.id.nav_home_icon, R.id.nav_home_label, tab == 0);
        updateNavTint(R.id.nav_statistics_icon, R.id.nav_statistics_label, tab == 1);
        updateNavTint(R.id.nav_subjects_icon, R.id.nav_subjects_label, tab == 2);
        updateNavTint(R.id.nav_settings_icon, R.id.nav_settings_label, tab == 3);

        contentContainer.removeAllViews();
        if (tab == 0) contentContainer.addView(buildHomeView());
        else if (tab == 1) contentContainer.addView(buildStatisticsView());
        else if (tab == 2) contentContainer.addView(buildSubjectsView());
        else contentContainer.addView(buildSettingsView());
    }

    private void updateNavTint(int iconId, int labelId, boolean active) {
        int color = getColor(active ? R.color.sc_accent_blue : R.color.sc_text_subtle);
        ((ImageView) findViewById(iconId)).setColorFilter(color);
        ((TextView) findViewById(labelId)).setTextColor(color);
    }

    private View buildHomeView() {
        ScrollView scroll = new ScrollView(this);
        LinearLayout root = verticalContainer();

        root.addView(heading("StudyCore"));
        long todaySec = stats.getTodayFocusedSeconds();
        int streak = stats.getCurrentStreakDays();
        root.addView(subtext("Today: " + TimeFormatter.formatDurationShort(todaySec) +
                " · Target: " + prefs.getDailyTargetMinutes() + "m · Streak: " + streak + "d"));

        Button startBtn = primaryButton("Start Studying (Strict Focus 50/10)");
        startBtn.setOnClickListener(v -> launchStudySession(1L, 1L, StudySession.TYPE_POMODORO, 50 * 60, 10 * 60, 4, true));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(54));
        lp.topMargin = dp(20);
        root.addView(startBtn, lp);

        Button quickBtn = outlineButton("Quick 25m Countdown (Normal Mode)");
        quickBtn.setOnClickListener(v -> launchStudySession(1L, 2L, StudySession.TYPE_COUNTDOWN, 25 * 60, 0, 1, false));
        LinearLayout.LayoutParams qlp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(48));
        qlp.topMargin = dp(10);
        root.addView(quickBtn, qlp);

        TextView recentTitle = sectionTitle("Recent Sessions");
        root.addView(recentTitle);
        List<StudySession> recent = db.getRecentSessions(5);
        for (StudySession s : recent) {
            root.addView(subtext(s.subjectName + " · " + TimeFormatter.formatDurationShort(s.actualDurationSec) + " · " + s.status));
        }
        if (recent.isEmpty()) {
            root.addView(subtext("No sessions logged yet. Start your first focus block above."));
        }

        scroll.addView(root);
        return scroll;
    }

    private View buildStatisticsView() {
        ScrollView scroll = new ScrollView(this);
        LinearLayout root = verticalContainer();
        root.addView(heading("Statistics"));
        root.addView(subtext("Completion rate: " + stats.getCompletionRatePercent() + "% · Streak: " + stats.getCurrentStreakDays() + " days"));

        WeeklyBarChartView chart = new WeeklyBarChartView(this);
        chart.setValues(stats.getLast7DaysMinutes());
        LinearLayout.LayoutParams clp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(180));
        clp.topMargin = dp(16);
        root.addView(chart, clp);

        root.addView(sectionTitle("History"));
        ListView list = new ListView(this);
        list.setAdapter(new SessionAdapter(this, db.getRecentSessions(25)));
        LinearLayout.LayoutParams llp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(320));
        llp.topMargin = dp(8);
        root.addView(list, llp);

        scroll.addView(root);
        return scroll;
    }

    private View buildSubjectsView() {
        ScrollView scroll = new ScrollView(this);
        LinearLayout root = verticalContainer();
        root.addView(heading("Subjects"));
        for (Subject s : db.getAllSubjects()) {
            Button row = outlineButton(s.name + " · " + TimeFormatter.formatDurationShort(s.totalFocusedSec) + " / " + s.dailyGoalMinutes + "m goal");
            row.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
            row.setOnClickListener(v -> {
                Intent i = new Intent(this, SubjectDetailActivity.class);
                i.putExtra(Constants.EXTRA_SUBJECT_ID, s.id);
                startActivity(i);
            });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT, dp(52));
            lp.topMargin = dp(10);
            root.addView(row, lp);
        }
        scroll.addView(root);
        return scroll;
    }

    private View buildSettingsView() {
        ScrollView scroll = new ScrollView(this);
        LinearLayout root = verticalContainer();
        root.addView(heading("Settings"));

        Button perms = primaryButton("Permissions & Privacy");
        perms.setOnClickListener(v -> startActivity(new Intent(this, PermissionsActivity.class)));
        LinearLayout.LayoutParams plp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(48));
        plp.topMargin = dp(16);
        root.addView(perms, plp);

        root.addView(sectionTitle("Focus Profiles"));
        for (FocusProfile p : db.getAllProfiles()) {
            Button btn = outlineButton(p.name + " · " + (p.strictModeEnabled ? "Strict" : "Normal"));
            btn.setOnClickListener(v -> {
                Intent i = new Intent(this, ProfileEditorActivity.class);
                i.putExtra(Constants.EXTRA_PROFILE_ID, p.id);
                startActivity(i);
            });
            LinearLayout.LayoutParams blp = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT, dp(48));
            blp.topMargin = dp(10);
            root.addView(btn, blp);
        }

        scroll.addView(root);
        return scroll;
    }

    private void launchStudySession(long subjectId, long profileId, String timerType,
                                    long studySec, long breakSec, int cycles, boolean strict) {
        Intent service = new Intent(this, FocusTimerService.class);
        service.setAction(Constants.ACTION_START);
        service.putExtra(Constants.EXTRA_SUBJECT_ID, subjectId);
        service.putExtra(Constants.EXTRA_PROFILE_ID, profileId);
        service.putExtra(Constants.EXTRA_TIMER_TYPE, timerType);
        service.putExtra(Constants.EXTRA_STUDY_SEC, studySec);
        service.putExtra(Constants.EXTRA_BREAK_SEC, breakSec);
        service.putExtra(Constants.EXTRA_TARGET_CYCLES, cycles);
        service.putExtra(Constants.EXTRA_STRICT_MODE, strict);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(service);
        } else {
            startService(service);
        }
        startActivity(new Intent(this, FocusModeActivity.class));
    }

    private LinearLayout verticalContainer() {
        LinearLayout ll = new LinearLayout(this);
        ll.setOrientation(LinearLayout.VERTICAL);
        ll.setPadding(dp(16), dp(20), dp(16), dp(24));
        return ll;
    }

    private TextView heading(String text) {
        TextView tv = new TextView(this);
        tv.setText(text);
        tv.setTextSize(24f);
        tv.setTextColor(getColor(R.color.sc_text_primary));
        return tv;
    }

    private TextView sectionTitle(String text) {
        TextView tv = new TextView(this);
        tv.setText(text);
        tv.setTextSize(16f);
        tv.setTextColor(getColor(R.color.sc_text_primary));
        tv.setPadding(0, dp(20), 0, dp(6));
        return tv;
    }

    private TextView subtext(String text) {
        TextView tv = new TextView(this);
        tv.setText(text);
        tv.setTextSize(13f);
        tv.setTextColor(getColor(R.color.sc_text_muted));
        tv.setPadding(0, dp(4), 0, dp(4));
        return tv;
    }

    private Button primaryButton(String text) {
        Button btn = new Button(this);
        btn.setText(text);
        btn.setAllCaps(false);
        btn.setBackgroundResource(R.drawable.bg_button_primary);
        btn.setTextColor(getColor(R.color.sc_white));
        return btn;
    }

    private Button outlineButton(String text) {
        Button btn = new Button(this);
        btn.setText(text);
        btn.setAllCaps(false);
        btn.setBackgroundResource(R.drawable.bg_button_outline);
        btn.setTextColor(getColor(R.color.sc_text_primary));
        return btn;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/activities/FocusModeActivity.java',
    language: 'java',
    category: 'Java Source',
    description: 'Distraction-free active study screen synced with FocusTimerService and optional Lock Task Mode.',
    content: `package com.studycore.app.activities;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.Bundle;
import android.widget.Button;
import android.widget.TextView;

import com.studycore.app.R;
import com.studycore.app.analytics.CircularProgressView;
import com.studycore.app.database.StudyDatabaseHelper;
import com.studycore.app.models.FocusProfile;
import com.studycore.app.models.Subject;
import com.studycore.app.preferences.FocusPreferences;
import com.studycore.app.restrictions.DevicePolicyHelper;
import com.studycore.app.services.FocusTimerService;
import com.studycore.app.timer.StudySessionManager;
import com.studycore.app.utils.Constants;
import com.studycore.app.utils.TimeFormatter;

public class FocusModeActivity extends Activity {
    private FocusPreferences prefs;
    private StudySessionManager sessionManager;
    private DevicePolicyHelper policyHelper;
    private StudyDatabaseHelper db;

    private TextView modeLabel;
    private TextView subjectLabel;
    private TextView cycleLabel;
    private TextView timerDisplay;
    private TextView phaseHint;
    private TextView blockedCounter;
    private CircularProgressView progressRing;
    private Button pauseBtn;

    private final BroadcastReceiver tickReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            renderState();
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_focus_mode);

        prefs = new FocusPreferences(this);
        sessionManager = new StudySessionManager(this);
        policyHelper = new DevicePolicyHelper(this);
        db = StudyDatabaseHelper.getInstance(this);

        modeLabel = findViewById(R.id.tv_focus_mode_badge);
        subjectLabel = findViewById(R.id.tv_focus_subject);
        cycleLabel = findViewById(R.id.tv_focus_cycle);
        timerDisplay = findViewById(R.id.tv_timer_display);
        phaseHint = findViewById(R.id.tv_phase_hint);
        blockedCounter = findViewById(R.id.tv_blocked_counter);
        progressRing = findViewById(R.id.progress_ring);
        pauseBtn = findViewById(R.id.btn_pause_resume);

        pauseBtn.setOnClickListener(v -> sendServiceAction(
                prefs.isPaused() ? Constants.ACTION_RESUME : Constants.ACTION_PAUSE));
        findViewById(R.id.btn_skip_phase).setOnClickListener(v -> sendServiceAction(Constants.ACTION_SKIP_PHASE));
        findViewById(R.id.btn_end_session).setOnClickListener(v -> confirmEndSession());

        if (prefs.isStrictFocusActive() && policyHelper.isDeviceOwner()) {
            FocusProfile p = db.getProfileById(prefs.getProfileId());
            if (p != null) {
                policyHelper.startOptionalLockTask(this, p.allowedPackages.toArray(new String[0]));
            }
        }
        renderState();
    }

    @Override
    protected void onResume() {
        super.onResume();
        IntentFilter filter = new IntentFilter(Constants.ACTION_TIMER_TICK);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(tickReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            registerReceiver(tickReceiver, filter);
        }
        renderState();
    }

    @Override
    protected void onPause() {
        try { unregisterReceiver(tickReceiver); } catch (IllegalArgumentException ignored) {}
        super.onPause();
    }

    private void renderState() {
        if (!prefs.isRunning()) {
            policyHelper.stopOptionalLockTask(this);
            finish();
            return;
        }
        Subject subject = db.getSubjectById(prefs.getSubjectId());
        subjectLabel.setText(subject != null ? subject.name : "Study Session");
        modeLabel.setText(prefs.isStrictFocusActive() ? "Strict Focus Mode" : "Normal Mode");
        cycleLabel.setText((prefs.isBreakPhase() ? "Break" : "Study Block") +
                " · Cycle " + prefs.getCurrentCycle() + " of " + prefs.getTargetCycles());

        long remaining = sessionManager.getCurrentPhaseRemainingSeconds();
        timerDisplay.setText(TimeFormatter.formatClock(remaining));
        phaseHint.setText(prefs.isPaused() ? "Paused" : (prefs.isBreakPhase() ? "Recharge before next cycle" : "Focus active"));
        blockedCounter.setText(prefs.getBlockedAttempts() + " distractions intercepted · " + prefs.getBlockedTimeSec() + "s blocked");
        pauseBtn.setText(prefs.isPaused() ? R.string.resume : R.string.pause);

        long total = prefs.isBreakPhase() ? prefs.getBreakDurationSec() : prefs.getStudyDurationSec();
        float pct = total > 0 ? Math.min(1f, (sessionManager.getCurrentElapsedMs() / 1000f) / total) : 0f;
        progressRing.setAccentColor(getColor(prefs.isStrictFocusActive() ? R.color.sc_accent_violet : R.color.sc_accent_blue));
        progressRing.setProgress(pct);
    }

    private void confirmEndSession() {
        FocusProfile p = db.getProfileById(prefs.getProfileId());
        if (p != null && !p.requireExitConfirmation) {
            policyHelper.stopOptionalLockTask(this);
            sendServiceAction(Constants.ACTION_STOP);
            finish();
            return;
        }
        new AlertDialog.Builder(this)
                .setTitle("End focus session early?")
                .setMessage("Your elapsed study time will be saved as an interrupted session.")
                .setPositiveButton("End Session", (d, w) -> {
                    policyHelper.stopOptionalLockTask(this);
                    sendServiceAction(Constants.ACTION_STOP);
                    finish();
                })
                .setNegativeButton("Keep Studying", null)
                .show();
    }

    private void sendServiceAction(String action) {
        Intent i = new Intent(this, FocusTimerService.class);
        i.setAction(action);
        startService(i);
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/activities/RestrictionActivity.java',
    language: 'java',
    category: 'Java Source',
    description: 'Full-screen calm restriction screen with Return to Study, Emergency Dialer, and recovery exit.',
    content: `package com.studycore.app.activities;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.os.Bundle;
import android.widget.ProgressBar;
import android.widget.TextView;

import com.studycore.app.R;
import com.studycore.app.database.StudyDatabaseHelper;
import com.studycore.app.models.Subject;
import com.studycore.app.preferences.FocusPreferences;
import com.studycore.app.services.FocusTimerService;
import com.studycore.app.timer.StudySessionManager;
import com.studycore.app.utils.Constants;
import com.studycore.app.utils.MotivationProvider;
import com.studycore.app.utils.TimeFormatter;

public class RestrictionActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_restriction);

        FocusPreferences prefs = new FocusPreferences(this);
        StudySessionManager sessionManager = new StudySessionManager(this);
        StudyDatabaseHelper db = StudyDatabaseHelper.getInstance(this);

        String blockedLabel = getIntent().getStringExtra(Constants.EXTRA_BLOCKED_LABEL);
        if (blockedLabel == null) blockedLabel = "Distracting app";

        Subject subject = db.getSubjectById(prefs.getSubjectId());
        String subjectName = subject != null ? subject.name : "Study Session";

        ((TextView) findViewById(R.id.tv_restricted_app)).setText(blockedLabel + " is restricted");
        ((TextView) findViewById(R.id.tv_restriction_subject)).setText(subjectName + " · Strict Focus Mode");
        ((TextView) findViewById(R.id.tv_restriction_time)).setText(
                TimeFormatter.formatClock(sessionManager.getCurrentPhaseRemainingSeconds()));
        ((TextView) findViewById(R.id.tv_motivation)).setText(
                MotivationProvider.pickMessage(prefs.getBlockedAttempts()));

        ProgressBar pb = findViewById(R.id.pb_restriction_progress);
        long total = Math.max(1L, prefs.getStudyDurationSec());
        int pct = (int) Math.min(100L, ((sessionManager.getCurrentElapsedMs() / 1000L) * 100L) / total);
        pb.setProgress(pct);

        findViewById(R.id.btn_return_study).setOnClickListener(v -> {
            startActivity(new Intent(this, FocusModeActivity.class));
            finish();
        });

        findViewById(R.id.btn_emergency_dialer).setOnClickListener(v -> {
            Intent dial = new Intent(Intent.ACTION_DIAL);
            startActivity(dial);
        });

        findViewById(R.id.btn_end_from_restriction).setOnClickListener(v ->
                new AlertDialog.Builder(this)
                        .setTitle("End Strict Focus Session?")
                        .setMessage("Your study time so far will be saved as interrupted.")
                        .setPositiveButton("End Session", (d, w) -> {
                            Intent stop = new Intent(this, FocusTimerService.class);
                            stop.setAction(Constants.ACTION_STOP);
                            startService(stop);
                            finish();
                        })
                        .setNegativeButton("Stay Focused", null)
                        .show());
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/activities/PermissionsActivity.java',
    language: 'java',
    category: 'Java Source',
    description: 'Permissions onboarding screen explaining each optional Android permission before launching system settings.',
    content: `package com.studycore.app.activities;

import android.accessibilityservice.AccessibilityServiceInfo;
import android.app.Activity;
import android.app.admin.DevicePolicyManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.accessibility.AccessibilityManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.studycore.app.R;
import com.studycore.app.accessibility.FocusAccessibilityService;
import com.studycore.app.restrictions.AppUsageTracker;
import com.studycore.app.restrictions.DevicePolicyHelper;

public class PermissionsActivity extends Activity {
    private LinearLayout container;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_permissions);
        container = findViewById(R.id.permissions_list_container);
        findViewById(R.id.btn_permissions_done).setOnClickListener(v -> finish());
    }

    @Override
    protected void onResume() {
        super.onResume();
        renderCards();
    }

    private void renderCards() {
        container.removeAllViews();
        AppUsageTracker usage = new AppUsageTracker(this);
        DevicePolicyHelper policy = new DevicePolicyHelper(this);

        addRow("Usage Access",
                usage.hasUsageAccess() ? "Granted" : "Not granted (fallback: timer only)",
                "Detects foreground app transitions to measure time in blocked apps during focus sessions.",
                () -> startActivity(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)));

        addRow("Accessibility Service (Optional)",
                isAccessibilityServiceEnabled() ? "Enabled" : "Off — Usage Access fallback available",
                "Provides faster foreground-app detection. Android or an OEM may turn it off; Usage Access remains a separate fallback.",
                () -> startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)));

        addRow("Notifications",
                "Persistent session status",
                "Shows ongoing countdown and break completion alerts.",
                () -> {
                    Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                    i.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                    startActivity(i);
                });

        addRow("Device Admin / Lock Task (Advanced)",
                policy.isDeviceOwner() ? "Device Owner Active" : (policy.isDeviceAdminActive() ? "Admin Only (cannot block apps)" : "Not configured"),
                "Standard Device Admin alone cannot block apps. True Lock Task Mode requires intentional ADB Device Owner provisioning on a dedicated device.",
                () -> {
                    Intent i = new Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN);
                    i.putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, policy.getAdminComponent());
                    i.putExtra(DevicePolicyManager.EXTRA_ADD_EXPLANATION, getString(R.string.device_admin_description));
                    startActivity(i);
                });
    }

    private boolean isAccessibilityServiceEnabled() {
        AccessibilityManager manager = (AccessibilityManager) getSystemService(ACCESSIBILITY_SERVICE);
        if (manager == null) return false;

        for (AccessibilityServiceInfo service : manager.getEnabledAccessibilityServiceList(
                AccessibilityServiceInfo.FEEDBACK_ALL_MASK)) {
            if (service.getResolveInfo() == null || service.getResolveInfo().serviceInfo == null) {
                continue;
            }
            String packageName = service.getResolveInfo().serviceInfo.packageName;
            String serviceName = service.getResolveInfo().serviceInfo.name;
            if (getPackageName().equals(packageName)
                    && FocusAccessibilityService.class.getName().equals(serviceName)) {
                return true;
            }
        }
        return false;
    }

    private void addRow(String title, String status, String explanation, Runnable onOpen) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setBackgroundResource(R.drawable.bg_card);
        int pad = dp(14);
        card.setPadding(pad, pad, pad, pad);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = dp(12);

        TextView t = new TextView(this);
        t.setText(title + " · " + status);
        t.setTextSize(15f);
        t.setTextColor(getColor(R.color.sc_text_primary));
        card.addView(t);

        TextView desc = new TextView(this);
        desc.setText(explanation);
        desc.setTextSize(12f);
        desc.setTextColor(getColor(R.color.sc_text_muted));
        desc.setPadding(0, dp(4), 0, dp(10));
        card.addView(desc);

        Button btn = new Button(this);
        btn.setText("Open Android Settings");
        btn.setAllCaps(false);
        btn.setBackgroundResource(R.drawable.bg_button_outline);
        btn.setTextColor(getColor(R.color.sc_text_primary));
        btn.setOnClickListener(v -> onOpen.run());
        card.addView(btn);

        container.addView(card, lp);
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/activities/AppSelectorActivity.java',
    language: 'java',
    category: 'Java Source',
    description: 'Installed launchable application browser allowing users to update profile whitelists.',
    content: `package com.studycore.app.activities;

import android.app.Activity;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.widget.EditText;
import android.widget.ListView;
import android.widget.Toast;

import com.studycore.app.R;
import com.studycore.app.adapters.AppInfoAdapter;
import com.studycore.app.database.StudyDatabaseHelper;
import com.studycore.app.models.AppEntry;
import com.studycore.app.utils.Constants;
import com.studycore.app.utils.InstalledAppsHelper;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class AppSelectorActivity extends Activity {
    private long profileId;
    private List<AppEntry> allApps = new ArrayList<>();
    private final List<AppEntry> filtered = new ArrayList<>();
    private AppInfoAdapter adapter;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_app_selector);

        profileId = getIntent().getLongExtra(Constants.EXTRA_PROFILE_ID, 1L);
        StudyDatabaseHelper db = StudyDatabaseHelper.getInstance(this);
        Set<String> allowed = db.getAllowedPackages(profileId);
        allApps = InstalledAppsHelper.loadLaunchableApps(this, allowed);
        filtered.addAll(allApps);

        ListView list = findViewById(R.id.lv_apps);
        adapter = new AppInfoAdapter(this, filtered);
        list.setAdapter(adapter);

        EditText search = findViewById(R.id.et_app_search);
        search.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) { filter(s.toString()); }
            @Override public void afterTextChanged(Editable s) {}
        });

        findViewById(R.id.btn_save_apps).setOnClickListener(v -> {
            Set<String> next = new HashSet<>();
            for (AppEntry entry : allApps) {
                if (entry.allowed || entry.protectedEssential) {
                    next.add(entry.packageName);
                }
            }
            db.replaceAllowedPackages(profileId, next);
            Toast.makeText(this, "Whitelist saved (" + next.size() + " allowed)", Toast.LENGTH_SHORT).show();
            finish();
        });
    }

    private void filter(String query) {
        String q = query.trim().toLowerCase();
        filtered.clear();
        for (AppEntry entry : allApps) {
            if (q.isEmpty() || entry.label.toLowerCase().contains(q) || entry.packageName.toLowerCase().contains(q)) {
                filtered.add(entry);
            }
        }
        adapter.notifyDataSetChanged();
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/activities/ProfileEditorActivity.java',
    language: 'java',
    category: 'Java Source',
    description: 'Edits a FocusProfile name, strict mode flag, exit confirmation toggle, and opens app whitelist selection.',
    content: `package com.studycore.app.activities;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.widget.EditText;
import android.widget.Switch;
import android.widget.Toast;

import com.studycore.app.R;
import com.studycore.app.database.StudyDatabaseHelper;
import com.studycore.app.models.FocusProfile;
import com.studycore.app.utils.Constants;

public class ProfileEditorActivity extends Activity {
    private FocusProfile profile;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile_editor);

        long profileId = getIntent().getLongExtra(Constants.EXTRA_PROFILE_ID, 1L);
        StudyDatabaseHelper db = StudyDatabaseHelper.getInstance(this);
        profile = db.getProfileById(profileId);
        if (profile == null) {
            finish();
            return;
        }

        EditText nameInput = findViewById(R.id.et_profile_name);
        Switch strictSwitch = findViewById(R.id.sw_strict_mode);
        Switch confirmSwitch = findViewById(R.id.sw_exit_confirm);

        nameInput.setText(profile.name);
        strictSwitch.setChecked(profile.strictModeEnabled);
        confirmSwitch.setChecked(profile.requireExitConfirmation);

        findViewById(R.id.btn_edit_whitelist).setOnClickListener(v -> {
            Intent i = new Intent(this, AppSelectorActivity.class);
            i.putExtra(Constants.EXTRA_PROFILE_ID, profile.id);
            startActivity(i);
        });

        findViewById(R.id.btn_save_profile).setOnClickListener(v -> {
            String nextName = nameInput.getText().toString().trim();
            if (!nextName.isEmpty()) profile.name = nextName;
            profile.strictModeEnabled = strictSwitch.isChecked();
            profile.requireExitConfirmation = confirmSwitch.isChecked();
            db.updateProfile(profile);
            Toast.makeText(this, "Profile updated", Toast.LENGTH_SHORT).show();
            finish();
        });
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/studycore/app/activities/SubjectDetailActivity.java',
    language: 'java',
    category: 'Java Source',
    description: 'Displays focused totals and session history filtered to a single study subject.',
    content: `package com.studycore.app.activities;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.widget.ListView;
import android.widget.TextView;

import com.studycore.app.R;
import com.studycore.app.adapters.SessionAdapter;
import com.studycore.app.database.StudyDatabaseHelper;
import com.studycore.app.models.StudySession;
import com.studycore.app.models.Subject;
import com.studycore.app.services.FocusTimerService;
import com.studycore.app.utils.Constants;
import com.studycore.app.utils.TimeFormatter;

import java.util.ArrayList;
import java.util.List;

public class SubjectDetailActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_subject_detail);

        long subjectId = getIntent().getLongExtra(Constants.EXTRA_SUBJECT_ID, 1L);
        StudyDatabaseHelper db = StudyDatabaseHelper.getInstance(this);
        Subject subject = db.getSubjectById(subjectId);
        if (subject == null) {
            finish();
            return;
        }

        ((TextView) findViewById(R.id.tv_subject_name)).setText(subject.name);
        ((TextView) findViewById(R.id.tv_subject_stats)).setText(
                TimeFormatter.formatDurationShort(subject.totalFocusedSec) +
                        " total · Daily goal " + subject.dailyGoalMinutes + "m");

        List<StudySession> filtered = new ArrayList<>();
        for (StudySession s : db.getRecentSessions(200)) {
            if (s.subjectId == subjectId) filtered.add(s);
        }
        ListView list = findViewById(R.id.lv_subject_sessions);
        list.setAdapter(new SessionAdapter(this, filtered));

        findViewById(R.id.btn_start_subject).setOnClickListener(v -> {
            Intent service = new Intent(this, FocusTimerService.class);
            service.setAction(Constants.ACTION_START);
            service.putExtra(Constants.EXTRA_SUBJECT_ID, subjectId);
            service.putExtra(Constants.EXTRA_PROFILE_ID, 1L);
            service.putExtra(Constants.EXTRA_TIMER_TYPE, StudySession.TYPE_POMODORO);
            service.putExtra(Constants.EXTRA_STUDY_SEC, 50L * 60L);
            service.putExtra(Constants.EXTRA_BREAK_SEC, 10L * 60L);
            service.putExtra(Constants.EXTRA_TARGET_CYCLES, 4);
            service.putExtra(Constants.EXTRA_STRICT_MODE, true);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                startForegroundService(service);
            } else {
                startService(service);
            }
            startActivity(new Intent(this, FocusModeActivity.class));
        });
    }
}
`,
  },
];
