import type { AndroidFileEntry } from '../types';

export const RESOURCE_FILES: AndroidFileEntry[] = [
  {
    path: 'app/src/main/res/values/colors.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Dark-first deep charcoal palette with cobalt blue and muted violet accents.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="sc_background">#0D0F14</color>
    <color name="sc_focus_background">#090B10</color>
    <color name="sc_surface">#141821</color>
    <color name="sc_surface_elevated">#1A1F2B</color>
    <color name="sc_border">#242A38</color>
    <color name="sc_text_primary">#E6E9F0</color>
    <color name="sc_text_muted">#949FB5</color>
    <color name="sc_text_subtle">#667188</color>
    <color name="sc_accent_blue">#5B8CFF</color>
    <color name="sc_accent_violet">#8B6CFF</color>
    <color name="sc_success">#10B981</color>
    <color name="sc_warning">#F59E0B</color>
    <color name="sc_danger">#EF4444</color>
    <color name="sc_white">#FFFFFF</color>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Localized UI copy and honest privacy/permission descriptions.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">StudyCore</string>
    <string name="nav_home">Home</string>
    <string name="nav_statistics">Statistics</string>
    <string name="nav_subjects">Subjects</string>
    <string name="nav_settings">Settings</string>
    <string name="start_studying">Start Studying</string>
    <string name="strict_focus_mode">Strict Focus Mode</string>
    <string name="normal_mode">Normal Mode</string>
    <string name="return_to_study">Return to Study</string>
    <string name="end_session">End Session</string>
    <string name="emergency_call">Emergency Dialer</string>
    <string name="pause">Pause</string>
    <string name="resume">Resume</string>
    <string name="skip_break">Skip Break</string>

    <string name="accessibility_service_label">StudyCore Focus Restriction Monitor</string>
    <string name="accessibility_service_description">Detects when a blocked app is opened while Strict Focus Mode is active and displays StudyCore\'s restriction screen. StudyCore never reads screen content, messages, passwords, or unrelated personal data.</string>

    <string name="device_admin_label">StudyCore Optional Managed Mode</string>
    <string name="device_admin_description">Optional receiver enabling Lock Task Mode strictly on legitimately provisioned Device Owner devices. Standard Device Administrator permission alone does not block other apps.</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/dimens.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Consistent spacing, typography, and corner-radius tokens.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <dimen name="sc_pad_screen">16dp</dimen>
    <dimen name="sc_pad_card">16dp</dimen>
    <dimen name="sc_radius_card">16dp</dimen>
    <dimen name="sc_radius_button">12dp</dimen>
    <dimen name="sc_nav_height">64dp</dimen>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Dark-first native Android theme built on Theme.DeviceDefault.NoActionBar.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.StudyCore" parent="android:Theme.DeviceDefault.NoActionBar">
        <item name="android:windowBackground">@color/sc_background</item>
        <item name="android:statusBarColor">@color/sc_background</item>
        <item name="android:navigationBarColor">@color/sc_surface</item>
        <item name="android:textColorPrimary">@color/sc_text_primary</item>
        <item name="android:textColorSecondary">@color/sc_text_muted</item>
        <item name="android:colorAccent">@color/sc_accent_blue</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>

    <style name="Theme.StudyCore.Focus" parent="Theme.StudyCore">
        <item name="android:windowBackground">@color/sc_focus_background</item>
        <item name="android:statusBarColor">@color/sc_focus_background</item>
        <item name="android:navigationBarColor">@color/sc_focus_background</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/xml/accessibility_service_config.xml',
    language: 'xml',
    category: 'Manifest & Config',
    description: 'Minimal AccessibilityService config subscribing strictly to window-state changes without reading window content.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<!-- Minimal privacy-first config: canRetrieveWindowContent is explicitly FALSE -->
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault"
    android:canRetrieveWindowContent="false"
    android:description="@string/accessibility_service_description"
    android:notificationTimeout="250"
    android:settingsActivity="com.studycore.app.activities.PermissionsActivity" />
`,
  },
  {
    path: 'app/src/main/res/xml/device_admin_policies.xml',
    language: 'xml',
    category: 'Manifest & Config',
    description: 'Empty minimal device-admin policy declaration used exclusively for optional Lock Task Mode.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<device-admin xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-policies>
        <!-- Minimal policy set. Never requests wipe-data or password-reset tricks. -->
        <force-lock />
    </uses-policies>
</device-admin>
`,
  },
  {
    path: 'app/src/main/res/xml/backup_rules.xml',
    language: 'xml',
    category: 'Manifest & Config',
    description: 'Local-only backup rules excluding transient timer state.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <include domain="database" path="studycore.db" />
    <exclude domain="sharedpref" path="studycore_runtime.xml" />
</full-backup-content>
`,
  },
  {
    path: 'app/src/main/res/xml/data_extraction_rules.xml',
    language: 'xml',
    category: 'Manifest & Config',
    description: 'Android 12+ data extraction rules keeping everything local.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup disableIfNoEncryptionCapabilities="true">
        <include domain="database" path="studycore.db" />
        <exclude domain="sharedpref" path="studycore_runtime.xml" />
    </cloud-backup>
</data-extraction-rules>
`,
  },
  {
    path: 'app/src/main/res/drawable/bg_card.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Single-elevation rounded charcoal card with subtle 1dp hairline border.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/sc_surface" />
    <stroke android:width="1dp" android:color="@color/sc_border" />
    <corners android:radius="@dimen/sc_radius_card" />
</shape>
`,
  },
  {
    path: 'app/src/main/res/drawable/bg_button_primary.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Primary cobalt blue rounded button background with ripple feedback.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ripple xmlns:android="http://schemas.android.com/apk/res/android"
    android:color="#40FFFFFF">
    <item>
        <shape android:shape="rectangle">
            <solid android:color="@color/sc_accent_blue" />
            <corners android:radius="@dimen/sc_radius_button" />
        </shape>
    </item>
</ripple>
`,
  },
  {
    path: 'app/src/main/res/drawable/bg_button_focus.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Muted violet rounded button used in Strict Focus Mode.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ripple xmlns:android="http://schemas.android.com/apk/res/android"
    android:color="#40FFFFFF">
    <item>
        <shape android:shape="rectangle">
            <solid android:color="@color/sc_accent_violet" />
            <corners android:radius="@dimen/sc_radius_button" />
        </shape>
    </item>
</ripple>
`,
  },
  {
    path: 'app/src/main/res/drawable/bg_button_outline.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Subtle bordered secondary button background.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ripple xmlns:android="http://schemas.android.com/apk/res/android"
    android:color="#22FFFFFF">
    <item>
        <shape android:shape="rectangle">
            <solid android:color="@color/sc_surface_elevated" />
            <stroke android:width="1dp" android:color="@color/sc_border" />
            <corners android:radius="@dimen/sc_radius_button" />
        </shape>
    </item>
</ripple>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_studycore_logo.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Vector launcher icon combining a minimalist shield and focus ring.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#0D0F14"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#5B8CFF"
        android:strokeWidth="6"
        android:pathData="M54,20c18.78,0 34,15.22 34,34s-15.22,34 -34,34 -34,-15.22 -34,-34 15.22,-34 34,-34z" />
    <path
        android:fillColor="#8B6CFF"
        android:pathData="M54,34l16,7v12c0,10.2 -6.8,19.7 -16,22.5 -9.2,-2.8 -16,-12.3 -16,-22.5V41l16,-7z" />
    <path
        android:fillColor="#0D0F14"
        android:pathData="M51,58.6l-5.6,-5.6 -2.8,2.8 8.4,8.4 14.4,-14.4 -2.8,-2.8z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_shield_lock.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Vector shield icon for Strict Focus Mode and RestrictionActivity.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#8B6CFF"
        android:pathData="M12,1L3,5v6c0,5.55 3.84,10.74 9,12 5.16,-1.26 9,-6.45 9,-12V5l-9,-4zM12,11.99h7c-0.53,4.12 -3.28,7.79 -7,8.94V12H5V6.3l7,-3.11v8.8z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_home.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Bottom navigation Home vector icon.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#E6E9F0"
        android:pathData="M10,20v-6h4v6h5v-8h3L12,3 2,12h3v8z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_chart.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Bottom navigation Statistics vector icon.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#E6E9F0"
        android:pathData="M5,9.2h3V19H5zM10.6,5h2.8v14h-2.8zM16.2,13H19v6h-2.8z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_book.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Bottom navigation Subjects vector icon.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#E6E9F0"
        android:pathData="M18,2H6c-1.1,0 -2,0.9 -2,2v16c0,1.1 0.9,2 2,2h12c1.1,0 2,-0.9 2,-2V4c0,-1.1 -0.9,-2 -2,-2zM6,4h5v8l-2.5,-1.5L6,12V4z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_settings.xml',
    language: 'xml',
    category: 'Resources & Drawables',
    description: 'Bottom navigation Settings vector icon.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#E6E9F0"
        android:pathData="M19.14,12.94c0.04,-0.3 0.06,-0.61 0.06,-0.94s-0.02,-0.64 -0.07,-0.94l2.03,-1.58c0.18,-0.14 0.23,-0.41 0.12,-0.61l-1.92,-3.32c-0.12,-0.22 -0.37,-0.29 -0.59,-0.22l-2.39,0.96c-0.5,-0.38 -1.03,-0.7 -1.62,-0.94L14.4,2.81c-0.04,-0.24 -0.24,-0.41 -0.48,-0.41h-3.84c-0.24,0 -0.43,0.17 -0.47,0.41L9.25,5.35C8.66,5.59 8.12,5.92 7.63,6.29L5.24,5.33c-0.22,-0.08 -0.47,0 -0.59,0.22L2.74,8.87C2.62,9.08 2.66,9.34 2.86,9.48l2.03,1.58C4.84,11.36 4.8,11.69 4.8,12s0.02,0.64 0.07,0.94l-2.03,1.58c-0.18,0.14 -0.23,0.41 -0.12,0.61l1.92,3.32c0.12,0.22 0.37,0.29 0.59,0.22l2.39,-0.96c0.5,0.38 1.03,0.7 1.62,0.94l0.36,2.54c0.05,0.24 0.24,0.41 0.48,0.41h3.84c0.24,0 0.44,-0.17 0.47,-0.41l0.36,-2.54c0.59,-0.24 1.13,-0.56 1.62,-0.94l2.39,0.96c0.22,0.08 0.47,0 0.59,-0.22l1.92,-3.32c0.12,-0.22 0.07,-0.47 -0.12,-0.61l-2.01,-1.58zM12,15.6c-1.98,0 -3.6,-1.62 -3.6,-3.6s1.62,-3.6 3.6,-3.6 3.6,1.62 3.6,3.6 -1.62,3.6 -3.6,3.6z" />
</vector>
`,
  },
];
