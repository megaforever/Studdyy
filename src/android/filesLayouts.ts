import type { AndroidFileEntry } from '../types';

export const LAYOUT_FILES: AndroidFileEntry[] = [
  {
    path: 'app/src/main/res/layout/activity_main.xml',
    language: 'xml',
    category: 'XML Layouts',
    description: 'Root host screen with scrollable content container and 4-tab bottom navigation bar.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/sc_background"
    android:orientation="vertical">

    <FrameLayout
        android:id="@+id/content_container"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1" />

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:background="@color/sc_border" />

    <LinearLayout
        android:id="@+id/bottom_nav"
        android:layout_width="match_parent"
        android:layout_height="@dimen/sc_nav_height"
        android:background="@color/sc_surface"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingHorizontal="8dp">

        <LinearLayout
            android:id="@+id/nav_home"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:gravity="center"
            android:orientation="vertical">

            <ImageView
                android:id="@+id/nav_home_icon"
                android:layout_width="22dp"
                android:layout_height="22dp"
                android:src="@drawable/ic_home"
                android:tint="@color/sc_accent_blue" />

            <TextView
                android:id="@+id/nav_home_label"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="4dp"
                android:text="@string/nav_home"
                android:textColor="@color/sc_accent_blue"
                android:textSize="11sp" />
        </LinearLayout>

        <LinearLayout
            android:id="@+id/nav_statistics"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:gravity="center"
            android:orientation="vertical">

            <ImageView
                android:id="@+id/nav_statistics_icon"
                android:layout_width="22dp"
                android:layout_height="22dp"
                android:src="@drawable/ic_chart"
                android:tint="@color/sc_text_subtle" />

            <TextView
                android:id="@+id/nav_statistics_label"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="4dp"
                android:text="@string/nav_statistics"
                android:textColor="@color/sc_text_subtle"
                android:textSize="11sp" />
        </LinearLayout>

        <LinearLayout
            android:id="@+id/nav_subjects"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:gravity="center"
            android:orientation="vertical">

            <ImageView
                android:id="@+id/nav_subjects_icon"
                android:layout_width="22dp"
                android:layout_height="22dp"
                android:src="@drawable/ic_book"
                android:tint="@color/sc_text_subtle" />

            <TextView
                android:id="@+id/nav_subjects_label"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="4dp"
                android:text="@string/nav_subjects"
                android:textColor="@color/sc_text_subtle"
                android:textSize="11sp" />
        </LinearLayout>

        <LinearLayout
            android:id="@+id/nav_settings"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:gravity="center"
            android:orientation="vertical">

            <ImageView
                android:id="@+id/nav_settings_icon"
                android:layout_width="22dp"
                android:layout_height="22dp"
                android:src="@drawable/ic_settings"
                android:tint="@color/sc_text_subtle" />

            <TextView
                android:id="@+id/nav_settings_label"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="4dp"
                android:text="@string/nav_settings"
                android:textColor="@color/sc_text_subtle"
                android:textSize="11sp" />
        </LinearLayout>
    </LinearLayout>
</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_focus_mode.xml',
    language: 'xml',
    category: 'XML Layouts',
    description: 'Dedicated distraction-free active study timer screen with circular progress ring.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/sc_focus_background"
    android:gravity="center_horizontal"
    android:orientation="vertical"
    android:padding="24dp">

    <TextView
        android:id="@+id/tv_focus_mode_badge"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="20dp"
        android:text="Strict Focus Mode · Deep Work"
        android:textColor="@color/sc_accent_violet"
        android:textSize="13sp" />

    <TextView
        android:id="@+id/tv_focus_subject"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:text="Mathematics"
        android:textColor="@color/sc_text_primary"
        android:textSize="26sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tv_focus_cycle"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:text="Study Block · Cycle 1 of 4"
        android:textColor="@color/sc_text_muted"
        android:textSize="13sp" />

    <FrameLayout
        android:layout_width="250dp"
        android:layout_height="250dp"
        android:layout_marginTop="40dp">

        <com.studycore.app.analytics.CircularProgressView
            android:id="@+id/progress_ring"
            android:layout_width="match_parent"
            android:layout_height="match_parent" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:gravity="center"
            android:orientation="vertical">

            <TextView
                android:id="@+id/tv_timer_display"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:fontFamily="monospace"
                android:text="50:00"
                android:textColor="@color/sc_text_primary"
                android:textSize="48sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tv_phase_hint"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="6dp"
                android:text="Focus active"
                android:textColor="@color/sc_text_subtle"
                android:textSize="13sp" />
        </LinearLayout>
    </FrameLayout>

    <TextView
        android:id="@+id/tv_blocked_counter"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="24dp"
        android:text="0 distractions intercepted · 0s blocked"
        android:textColor="@color/sc_text_muted"
        android:textSize="13sp" />

    <View
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="horizontal">

        <Button
            android:id="@+id/btn_pause_resume"
            android:layout_width="0dp"
            android:layout_height="52dp"
            android:layout_marginEnd="8dp"
            android:layout_weight="1"
            android:background="@drawable/bg_button_primary"
            android:text="@string/pause"
            android:textAllCaps="false"
            android:textColor="@color/sc_white"
            android:textSize="15sp"
            android:textStyle="bold" />

        <Button
            android:id="@+id/btn_skip_phase"
            android:layout_width="0dp"
            android:layout_height="52dp"
            android:layout_marginStart="8dp"
            android:layout_weight="1"
            android:background="@drawable/bg_button_outline"
            android:text="Break"
            android:textAllCaps="false"
            android:textColor="@color/sc_text_primary"
            android:textSize="15sp" />
    </LinearLayout>

    <Button
        android:id="@+id/btn_end_session"
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:layout_marginTop="12dp"
        android:background="@drawable/bg_button_outline"
        android:text="@string/end_session"
        android:textAllCaps="false"
        android:textColor="@color/sc_danger"
        android:textSize="14sp" />
</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_restriction.xml',
    language: 'xml',
    category: 'XML Layouts',
    description: 'Calm full-screen restriction screen shown when a blocked app opens during Strict Focus Mode.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/sc_focus_background"
    android:gravity="center_horizontal"
    android:orientation="vertical"
    android:padding="28dp">

    <ImageView
        android:layout_width="48dp"
        android:layout_height="48dp"
        android:layout_marginTop="48dp"
        android:src="@drawable/ic_shield_lock" />

    <TextView
        android:id="@+id/tv_restricted_app"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="20dp"
        android:text="Instagram is restricted"
        android:textColor="@color/sc_text_primary"
        android:textSize="22sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tv_restriction_subject"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="6dp"
        android:text="Mathematics · Strict Focus Mode"
        android:textColor="@color/sc_text_muted"
        android:textSize="14sp" />

    <TextView
        android:id="@+id/tv_restriction_time"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="36dp"
        android:fontFamily="monospace"
        android:text="42:18"
        android:textColor="@color/sc_text_primary"
        android:textSize="52sp"
        android:textStyle="bold" />

    <ProgressBar
        android:id="@+id/pb_restriction_progress"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent"
        android:layout_height="6dp"
        android:layout_marginTop="16dp"
        android:max="100"
        android:progress="35"
        android:progressTint="@color/sc_accent_violet" />

    <TextView
        android:id="@+id/tv_motivation"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="32dp"
        android:gravity="center"
        android:lineSpacingExtra="4dp"
        android:text="This app will still be there when your session ends."
        android:textColor="@color/sc_text_muted"
        android:textSize="15sp" />

    <View
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1" />

    <Button
        android:id="@+id/btn_return_study"
        android:layout_width="match_parent"
        android:layout_height="52dp"
        android:background="@drawable/bg_button_focus"
        android:text="@string/return_to_study"
        android:textAllCaps="false"
        android:textColor="@color/sc_white"
        android:textSize="15sp"
        android:textStyle="bold" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        android:orientation="horizontal">

        <Button
            android:id="@+id/btn_emergency_dialer"
            android:layout_width="0dp"
            android:layout_height="46dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:background="@drawable/bg_button_outline"
            android:text="@string/emergency_call"
            android:textAllCaps="false"
            android:textColor="@color/sc_text_primary"
            android:textSize="13sp" />

        <Button
            android:id="@+id/btn_end_from_restriction"
            android:layout_width="0dp"
            android:layout_height="46dp"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:background="@drawable/bg_button_outline"
            android:text="@string/end_session"
            android:textAllCaps="false"
            android:textColor="@color/sc_danger"
            android:textSize="13sp" />
    </LinearLayout>
</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_permissions.xml',
    language: 'xml',
    category: 'XML Layouts',
    description: 'Permissions onboarding screen explaining every permission and graceful fallback.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/sc_background">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="16dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Permissions &amp; Privacy"
            android:textColor="@color/sc_text_primary"
            android:textSize="22sp"
            android:textStyle="bold" />

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:text="All study records remain strictly on this device in SQLite. Every permission below is optional with graceful fallbacks."
            android:textColor="@color/sc_text_muted"
            android:textSize="13sp" />

        <LinearLayout
            android:id="@+id/permissions_list_container"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:orientation="vertical" />

        <Button
            android:id="@+id/btn_permissions_done"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="20dp"
            android:background="@drawable/bg_button_primary"
            android:text="Done"
            android:textAllCaps="false"
            android:textColor="@color/sc_white"
            android:textSize="15sp" />
    </LinearLayout>
</ScrollView>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_app_selector.xml',
    language: 'xml',
    category: 'XML Layouts',
    description: 'Installed launchable application whitelist selector with search filter.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/sc_background"
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:id="@+id/tv_selector_title"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Allowed Applications"
        android:textColor="@color/sc_text_primary"
        android:textSize="20sp"
        android:textStyle="bold" />

    <TextView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:text="Phone, Clock, Calculator, Calendar, and StudyCore remain protected and cannot be blocked."
        android:textColor="@color/sc_text_muted"
        android:textSize="12sp" />

    <EditText
        android:id="@+id/et_app_search"
        android:layout_width="match_parent"
        android:layout_height="46dp"
        android:layout_marginTop="12dp"
        android:background="@drawable/bg_card"
        android:hint="Search installed apps..."
        android:paddingHorizontal="14dp"
        android:singleLine="true"
        android:textColor="@color/sc_text_primary"
        android:textColorHint="@color/sc_text_subtle"
        android:textSize="14sp" />

    <ListView
        android:id="@+id/lv_apps"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginTop="12dp"
        android:layout_weight="1"
        android:divider="@color/sc_border"
        android:dividerHeight="1dp" />

    <Button
        android:id="@+id/btn_save_apps"
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:layout_marginTop="12dp"
        android:background="@drawable/bg_button_primary"
        android:text="Save Whitelist"
        android:textAllCaps="false"
        android:textColor="@color/sc_white"
        android:textSize="15sp" />
</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_profile_editor.xml',
    language: 'xml',
    category: 'XML Layouts',
    description: 'Focus profile editor configuring strictness, exit confirmation, and app whitelist.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/sc_background">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="16dp">

        <TextView
            android:id="@+id/tv_profile_title"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Edit Focus Profile"
            android:textColor="@color/sc_text_primary"
            android:textSize="22sp"
            android:textStyle="bold" />

        <EditText
            android:id="@+id/et_profile_name"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="16dp"
            android:background="@drawable/bg_card"
            android:hint="Profile name"
            android:paddingHorizontal="14dp"
            android:textColor="@color/sc_text_primary"
            android:textColorHint="@color/sc_text_subtle" />

        <Switch
            android:id="@+id/sw_strict_mode"
            android:layout_width="match_parent"
            android:layout_height="52dp"
            android:layout_marginTop="16dp"
            android:text="Enable Strict Focus restrictions"
            android:textColor="@color/sc_text_primary" />

        <Switch
            android:id="@+id/sw_exit_confirm"
            android:layout_width="match_parent"
            android:layout_height="52dp"
            android:text="Confirm before ending session"
            android:textColor="@color/sc_text_primary" />

        <Button
            android:id="@+id/btn_edit_whitelist"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="16dp"
            android:background="@drawable/bg_button_outline"
            android:text="Configure Allowed Apps"
            android:textAllCaps="false"
            android:textColor="@color/sc_text_primary" />

        <Button
            android:id="@+id/btn_save_profile"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="12dp"
            android:background="@drawable/bg_button_primary"
            android:text="Save Profile"
            android:textAllCaps="false"
            android:textColor="@color/sc_white" />
    </LinearLayout>
</ScrollView>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_subject_detail.xml',
    language: 'xml',
    category: 'XML Layouts',
    description: 'Subject progress summary, daily goal editor, and session history.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/sc_background"
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:id="@+id/tv_subject_name"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Mathematics"
        android:textColor="@color/sc_text_primary"
        android:textSize="24sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tv_subject_stats"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="6dp"
        android:fontFamily="monospace"
        android:text="0h 0m total · Goal 60m/day"
        android:textColor="@color/sc_text_muted"
        android:textSize="13sp" />

    <ListView
        android:id="@+id/lv_subject_sessions"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginTop="16dp"
        android:layout_weight="1"
        android:divider="@color/sc_border"
        android:dividerHeight="1dp" />

    <Button
        android:id="@+id/btn_start_subject"
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:layout_marginTop="12dp"
        android:background="@drawable/bg_button_primary"
        android:text="@string/start_studying"
        android:textAllCaps="false"
        android:textColor="@color/sc_white" />
</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/item_app_row.xml',
    language: 'xml',
    category: 'XML Layouts',
    description: 'Row layout for installed app whitelist selection.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="60dp"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:paddingHorizontal="6dp">

    <LinearLayout
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical">

        <TextView
            android:id="@+id/tv_app_name"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:textColor="@color/sc_text_primary"
            android:textSize="15sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tv_app_package"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:fontFamily="monospace"
            android:maxLines="1"
            android:textColor="@color/sc_text_subtle"
            android:textSize="11sp" />
    </LinearLayout>

    <CheckBox
        android:id="@+id/cb_allowed"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:buttonTint="@color/sc_accent_blue" />
</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/item_session_row.xml',
    language: 'xml',
    category: 'XML Layouts',
    description: 'Row layout displaying a completed or interrupted study session.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="64dp"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:paddingHorizontal="4dp">

    <LinearLayout
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical">

        <TextView
            android:id="@+id/tv_session_subject"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:textColor="@color/sc_text_primary"
            android:textSize="15sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tv_session_meta"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:textColor="@color/sc_text_subtle"
            android:textSize="12sp" />
    </LinearLayout>

    <TextView
        android:id="@+id/tv_session_duration"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:fontFamily="monospace"
        android:textColor="@color/sc_text_primary"
        android:textSize="14sp"
        android:textStyle="bold" />
</LinearLayout>
`,
  },
];
