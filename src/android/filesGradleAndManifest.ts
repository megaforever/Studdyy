import type { AndroidFileEntry } from '../types';

export const KOTLIN_DSL_GRADLE_FILES: AndroidFileEntry[] = [
  {
    path: 'settings.gradle.kts',
    language: 'gradle',
    category: 'Gradle & Build',
    description: 'Root Kotlin DSL settings preserving Google, Maven Central, and Gradle Plugin Portal repositories.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "StudyCore"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    language: 'gradle',
    category: 'Gradle & Build',
    description: 'Root Kotlin DSL build script using version catalog alias pinned to AGP 8.9.2.',
    content: `// Top-level build file for StudyCore (Code on the Go compatible — AGP 8.9.2)
plugins {
    alias(libs.plugins.android.application) apply false
}

tasks.register<Delete>("clean") {
    delete(rootProject.layout.buildDirectory)
}
`,
  },
  {
    path: 'gradle/libs.versions.toml',
    language: 'toml',
    category: 'Gradle & Build',
    description: 'Gradle version catalog pinning AGP 8.9.2 with zero third-party runtime dependencies.',
    content: `[versions]
agp = "8.9.2"

[libraries]
# Intentionally empty: StudyCore uses standard Android SDK APIs (API 26–35) only,
# avoiding heavy Maven downloads and keeping 4 GB RAM builds fast and reliable.

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
`,
  },
  {
    path: 'app/build.gradle.kts',
    language: 'gradle',
    category: 'Gradle & Build',
    description: 'App module Kotlin DSL build script keeping Java 17, XML layouts, API 26–35, and zero Compose/Kotlin migration.',
    content: `plugins {
    alias(libs.plugins.android.application)
}

android {
    namespace = "com.studycore.app"
    compileSdk = 35
    buildToolsVersion = "35.0.0"

    defaultConfig {
        applicationId = "com.studycore.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "android.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            applicationIdSuffix = ".debug"
            isDebuggable = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures {
        buildConfig = false
        compose = false
        viewBinding = false
    }

    lint {
        abortOnError = false
        checkReleaseBuilds = false
    }
}

dependencies {
    // Zero external runtime libraries: compiles rapidly and offline in Code on the Go.
}
`,
  },
  {
    path: 'gradle.properties',
    language: 'properties',
    category: 'Gradle & Build',
    description: 'Low-memory Gradle flags tuned for a 4 GB RAM Redmi Note 11 running Android 13 (MIUI).',
    content: `# Tuned for 4 GB RAM Android 13 (Redmi Note 11 / MIUI) in Code on the Go
org.gradle.jvmargs=-Xmx768m -XX:MaxMetaspaceSize=384m -XX:+UseG1GC -Dfile.encoding=UTF-8
org.gradle.daemon=true
org.gradle.parallel=false
org.gradle.workers.max=1
org.gradle.caching=false
org.gradle.vfs.watch=false
org.gradle.configureondemand=false

# Keep Kotlin DSL script evaluation inside the single Gradle JVM
kotlin.compiler.execution.strategy=in-process

# Pure Android SDK (no AndroidX needed for StudyCore)
android.useAndroidX=false
android.nonTransitiveRClass=true
android.defaults.buildfeatures.buildconfig=false
`,
  },
  {
    path: 'gradle/wrapper/gradle-wrapper.properties',
    language: 'properties',
    category: 'Gradle & Build',
    description: 'Gradle wrapper pinned to Gradle 8.11.1 to pair with AGP 8.9.2.',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.11.1-bin.zip
distributionSha256Sum=f397b287023acdba1e9f6fc5ea72d22dd63669d59ed4a289a29b1a76eee151c6
networkTimeout=15000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
  },
  {
    path: 'README_CODE_ON_THE_GO.md',
    language: 'markdown',
    category: 'Documentation',
    description: 'Verified Code on the Go setup, 4 GB RAM Redmi Note 11 tuning, SDK 35 steps, build commands, and troubleshooting.',
    content: `# StudyCore — Code on the Go Configuration Guide (4 GB RAM / Android 13)

This configuration preserves your exact existing stack without downgrading or migrating anything:

- **Android Gradle Plugin**: \`8.9.2\`
- **Gradle Wrapper**: \`8.11.1\`
- **Source / Target Compatibility**: **Java 17** (built cleanly by Code on the Go's bundled **JDK 21**)
- **Language & UI**: **Java + XML layouts** (no Kotlin source conversion, no Jetpack Compose)
- **Build Scripts**: **Gradle Kotlin DSL** (\`*.gradle.kts\` + \`gradle/libs.versions.toml\`)
- **SDK Levels**: \`compileSdk = 35\`, \`targetSdk = 35\`, \`minSdk = 26\`
- **Target Device**: Redmi Note 11 · **4 GB RAM** · Android 13 (MIUI)

## 1. Compatibility Assessment

- **AGP 8.9.2 & Gradle 8.11.1**: Supported by Code on the Go (official AGP range starts at \`7.3.0\` through \`8.11.0\`+, up to \`9.3.1\` on newer builds).
- **JDK**: Code on the Go ships bundled with **JDK 21** rather than standalone JDK 17. Because JDK 21 is backward-compatible with \`JavaVersion.VERSION_17\` bytecode and officially supported by Gradle 8.11.1 + AGP 8.9.2, keep \`compileOptions\` at **VERSION_17**.
- **Kotlin DSL & Version Catalogs**: Supported (\`settings.gradle.kts\`, \`build.gradle.kts\`, \`app/build.gradle.kts\`, \`gradle/libs.versions.toml\`).
- **RAM Limitation**: Code on the Go recommends ~**4 GB free RAM** (1.5 GB free minimum). On a **4 GB total RAM** Redmi Note 11, close background apps, apply the tuned \`gradle.properties\`, and tame MIUI/Android 13 process killing below.

## 2. Verify / Install Android SDK 35 in Code on the Go

Inside Code on the Go's built-in terminal (if \`android-35\` or \`build-tools;35.0.0\` is missing):

\`\`\`bash
yes | sdkmanager --licenses
sdkmanager "platforms;android-35" "build-tools;35.0.0" "platform-tools" "cmdline-tools;latest"
\`\`\`

Verify installed packages:

\`\`\`bash
sdkmanager --list_installed
java -version
\`\`\`

## 3. Low-RAM & MIUI / Android 13 Setup (Redmi Note 11)

1. **MIUI Battery Saver**: App Info → Code on the Go → Battery Saver → **No restrictions**.
2. **Autostart**: App Info → Enable **Autostart** and lock Code on the Go in Recents.
3. **Android 13 Phantom Process Killer** (run once via wireless ADB if builds die with \`Signal 9\`):

\`\`\`bash
adb shell settings put global settings_enable_monitor_phantom_procs false
adb shell /system/bin/device_config put activity_manager max_phantom_processes 2147483647
\`\`\`

## 4. Build Commands (Code on the Go Gradle integration)

The ZIP includes the pinned Gradle wrapper properties and checksum, but does not bundle the generated wrapper launcher script/JAR. Use Code on the Go's Gradle integration or its installed Gradle executable from the project root:

```bash
gradle --version
gradle assembleDebug --no-parallel --max-workers=1
gradle assembleRelease --no-parallel --max-workers=1
```

### APK Output Locations
- Debug APK: \`app/build/outputs/apk/debug/app-debug.apk\`
- Release APK (unsigned until you sign it): \`app/build/outputs/apk/release/app-release-unsigned.apk\`

## 5. Quick Troubleshooting

- **\`Signal 9\` / daemon killed**: Run the Phantom Process Killer ADB commands above, close all other apps, and lower \`-Xmx768m\` to \`-Xmx512m\` in \`gradle.properties\`.
- **\`OutOfMemoryError: Java heap space\`**: Raise \`-Xmx768m\` to \`-Xmx896m\` only after closing background apps; keep \`org.gradle.workers.max=1\`.
- **\`SDK location not found\`**: Create \`local.properties\` with \`sdk.dir=<your Code on the Go ANDROID_HOME path>\` (check with \`echo $ANDROID_HOME\`).
- **\`aapt2\` errors**: Ensure \`buildToolsVersion = "35.0.0"\` matches the ARM64-compatible \`aapt2\` bundled with Code on the Go.
`,
  },
];

export const GRADLE_AND_MANIFEST_FILES: AndroidFileEntry[] = [
  {
    path: 'settings.gradle',
    language: 'gradle',
    category: 'Gradle & Build',
    description: 'Root Gradle settings declaring repositories and the :app module.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "StudyCore"
include(":app")
`,
  },
  {
    path: 'build.gradle',
    language: 'gradle',
    category: 'Gradle & Build',
    description: 'Root build configuration pinned to Android Gradle Plugin 8.9.2.',
    content: `// Top-level build file for StudyCore (ZeroStudio compatible)
plugins {
    id 'com.android.application' version '8.9.2' apply false
}

tasks.register('clean', Delete) {
    delete rootProject.layout.buildDirectory
}
`,
  },
  {
    path: 'app/build.gradle',
    language: 'gradle',
    category: 'Gradle & Build',
    description: 'App module build file using Java 17, API 26–35, and zero third-party runtime dependencies.',
    content: `plugins {
    id 'com.android.application'
}

android {
    namespace 'com.studycore.app'
    compileSdk 35

    defaultConfig {
        applicationId "com.studycore.app"
        minSdk 26
        targetSdk 35
        versionCode 1
        versionName "1.0.0"

        testInstrumentationRunner "android.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            minifyEnabled false
            shrinkResources false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
        debug {
            applicationIdSuffix ".debug"
            debuggable true
        }
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }

    lint {
        abortOnError false
        checkReleaseBuilds false
    }
}

dependencies {
    // Intentionally zero external runtime dependencies.
    // Built purely on standard Android SDK APIs (API 26+) so StudyCore compiles
    // fast, reliably, and offline inside ZeroStudio on Android devices.
}
`,
  },
  {
    path: 'gradle.properties',
    language: 'properties',
    category: 'Gradle & Build',
    description: 'Memory and build-flag defaults tuned for mobile ZeroStudio environments.',
    content: `org.gradle.jvmargs=-Xmx1536m -Dfile.encoding=UTF-8
org.gradle.parallel=false
org.gradle.caching=false
android.useAndroidX=false
android.nonTransitiveRClass=true
android.defaults.buildfeatures.buildconfig=false
`,
  },
  {
    path: 'gradle/wrapper/gradle-wrapper.properties',
    language: 'properties',
    category: 'Gradle & Build',
    description: 'Gradle wrapper pinned to Gradle 8.11.1 to pair cleanly with AGP 8.9.2 and JDK 17.',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.11.1-bin.zip
distributionSha256Sum=f397b287023acdba1e9f6fc5ea72d22dd63669d59ed4a289a29b1a76eee151c6
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
  },
  {
    path: 'app/proguard-rules.pro',
    language: 'text',
    category: 'Gradle & Build',
    description: 'Keep rules for receivers, services, and accessibility components.',
    content: `# StudyCore ProGuard / R8 keep rules
-keep public class com.studycore.app.accessibility.FocusAccessibilityService { *; }
-keep public class com.studycore.app.receivers.StudyDeviceAdminReceiver { *; }
-keep public class com.studycore.app.receivers.BootReceiver { *; }
-keep public class com.studycore.app.receivers.SessionAlarmReceiver { *; }
-keep public class com.studycore.app.services.FocusTimerService { *; }
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    category: 'Manifest & Config',
    description: 'Complete manifest declaring API 35 foreground service type, optional Accessibility, Usage Access, Device Admin, package visibility, and activities.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Session timer foreground service (Android 8.0 – 15) -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />

    <!-- Session notifications and timer feedback -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <!-- Optional: restore active/scheduled sessions after reboot -->
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />

    <!-- Optional: detect foreground apps via UsageStatsManager -->
    <uses-permission
        android:name="android.permission.PACKAGE_USAGE_STATS"
        tools:ignore="ProtectedPermissions" />

    <!-- Optional: discover launchable apps on Android 11+ (API 30+) -->
    <queries>
        <intent>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent>
    </queries>

    <application
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@drawable/ic_studycore_logo"
        android:label="@string/app_name"
        android:roundIcon="@drawable/ic_studycore_logo"
        android:supportsRtl="true"
        android:theme="@style/Theme.StudyCore">

        <!-- Main dashboard with 4-tab bottom navigation -->
        <activity
            android:name=".activities.MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Distraction-free active study timer screen -->
        <activity
            android:name=".activities.FocusModeActivity"
            android:exported="false"
            android:launchMode="singleTop"
            android:screenOrientation="portrait"
            android:theme="@style/Theme.StudyCore.Focus" />

        <!-- Full-screen restriction screen shown when a blocked app opens -->
        <activity
            android:name=".activities.RestrictionActivity"
            android:excludeFromRecents="true"
            android:exported="false"
            android:launchMode="singleTask"
            android:taskAffinity="com.studycore.app.restriction"
            android:theme="@style/Theme.StudyCore.Focus" />

        <!-- Dedicated permissions onboarding and privacy explanations -->
        <activity
            android:name=".activities.PermissionsActivity"
            android:exported="false"
            android:parentActivityName=".activities.MainActivity" />

        <!-- Installed launchable apps selector & whitelist manager -->
        <activity
            android:name=".activities.AppSelectorActivity"
            android:exported="false"
            android:parentActivityName=".activities.MainActivity" />

        <!-- Focus profile editor -->
        <activity
            android:name=".activities.ProfileEditorActivity"
            android:exported="false"
            android:parentActivityName=".activities.MainActivity" />

        <!-- Subject detail & history -->
        <activity
            android:name=".activities.SubjectDetailActivity"
            android:exported="false"
            android:parentActivityName=".activities.MainActivity" />

        <!-- Persistent foreground timer & UsageStats monitor service -->
        <service
            android:name=".services.FocusTimerService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="student_focus_study_timer_and_optional_app_usage_tracking" />
        </service>

        <!-- Optional AccessibilityService (explicit user opt-in only) -->
        <service
            android:name=".accessibility.FocusAccessibilityService"
            android:exported="true"
            android:label="@string/accessibility_service_label"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service_config" />
        </service>

        <!-- Restore active session timer and scheduled reminders after reboot -->
        <receiver
            android:name=".receivers.BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>

        <!-- Scheduled study session reminders -->
        <receiver
            android:name=".receivers.SessionAlarmReceiver"
            android:enabled="true"
            android:exported="false" />

        <!-- Optional Device Admin receiver (Lock Task only if legitimately provisioned as Device Owner) -->
        <receiver
            android:name=".receivers.StudyDeviceAdminReceiver"
            android:description="@string/device_admin_description"
            android:exported="true"
            android:label="@string/device_admin_label"
            android:permission="android.permission.BIND_DEVICE_ADMIN">
            <meta-data
                android:name="android.app.device_admin"
                android:resource="@xml/device_admin_policies" />
            <intent-filter>
                <action android:name="android.app.action.DEVICE_ADMIN_ENABLED" />
            </intent-filter>
        </receiver>

    </application>
</manifest>
`,
  },
  {
    path: 'README_ZEROSTUDIO.md',
    language: 'markdown',
    category: 'Documentation',
    description: 'Complete build, install, permission, and optional Device Owner guide tailored for ZeroStudio v20250701-NoChatai.',
    content: `# StudyCore — ZeroStudio Build & Installation Guide

StudyCore is a 100% offline-first native Android study lockdown and productivity application written in **Java + XML** using pure Android SDK APIs (API 26–35).

- **IDE Target**: ZeroStudio \`v20250701-NoChatai\` (https://github.com/msmt2017/ZeroStudio)
- **AGP**: \`8.9.2\`
- **Gradle**: \`8.11.1\`
- **JDK**: \`17\`
- **minSdk**: \`26\` (Android 8.0)
- **compileSdk / targetSdk**: \`35\` (Android 15)
- **Dependencies**: Zero third-party runtime libraries (no Kotlin, no Flutter, no React Native, no NDK, no backend, no AI, no ads).

## 1. Extract & Open in ZeroStudio

1. Unzip \`StudyCore-ZeroStudio-Android.zip\` to a writable folder such as \`/storage/emulated/0/ZeroStudioProjects/StudyCore\`.
2. Launch **ZeroStudio**.
3. Tap **Open Project** and select the extracted \`StudyCore\` root folder (the folder containing \`settings.gradle\`).
4. Verify ZeroStudio is configured with:
   - **JDK 17**
   - **Android SDK Platform 35** (install via ZeroStudio terminal if missing: \`sdkmanager "platforms;android-35" "build-tools;35.0.0"\`)
5. Run **Gradle Sync**. Because StudyCore has zero external Maven runtime libraries, sync completes quickly even on mobile hardware.

## 2. Build & Install the APK

From ZeroStudio's build button or terminal:

\`\`\`bash
gradle assembleDebug
\`\`\`

Install the generated debug APK located at:

\`\`\`
app/build/outputs/apk/debug/app-debug.apk
\`\`\`

## 3. Permissions & Honest Capability Guide

StudyCore never silently requests or abuses Android permissions. Every permission is optional and explained in **Settings → Permissions & Privacy**:

| Permission | What it enables | Fallback if denied |
| :--- | :--- | :--- |
| **Usage Access** | Reads foreground package transitions via \`UsageStatsManager\` / \`UsageEvents\` to track time spent in distracting apps during focus sessions. | Timer continues normally without app-usage logs. |
| **Accessibility Service** | Optional faster detection of blocked foreground apps. It does **not** read screen text, passwords, or messages. Android/OEM software may disable it, so check its status after updates. | Usage Access polling remains available but can be slower. |
| **Notifications** | Displays persistent foreground session countdown & break completion alerts. | Timer still tracks accurately using \`SystemClock.elapsedRealtime()\`. |
| **Device Admin (Optional)** | Allows Android to register \`StudyDeviceAdminReceiver\`. **Important:** Standard Device Administrator permission **cannot** block other apps on modern Android. | Strict Focus Mode relies on Usage Access + Accessibility instead. |
| **Device Owner (Optional Advanced)** | Enables genuine **Lock Task Mode** (\`startLockTask()\`) on dedicated managed devices. Must be provisioned intentionally via ADB on a fresh device with no accounts. | Not required for normal student use. |

## 4. Optional Managed-Device Lock Task Mode (ADB)

Only use this on a **dedicated, factory-reset study device** with no personal Google accounts added:

\`\`\`bash
adb shell dpm set-device-owner com.studycore.app/.receivers.StudyDeviceAdminReceiver
\`\`\`

The current build does not provide an in-app Device Owner removal control or automatically activate Lock Task Mode. Do not provision Device Owner on your everyday phone; the helper is an advanced scaffold and needs an explicit in-app opt-in flow before it can safely be used.

## 5. Emergency & Recovery Guarantees

StudyCore never blocks:
- Phone / Emergency dialer (\`com.android.dialer\`, \`com.google.android.dialer\`)
- Clock & Alarms
- Calculator & Calendar
- StudyCore itself
- Android Settings recovery controls

Every restriction screen includes **Return to Study**, **Emergency Dialer**, and a confirmation-gated **End Session** action.
`,
  },
];
