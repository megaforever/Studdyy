import JSZip from 'jszip';
import type { AndroidFileEntry, BuildTarget } from '../types';
import {
  GRADLE_AND_MANIFEST_FILES,
  KOTLIN_DSL_GRADLE_FILES,
} from './filesGradleAndManifest';
import { RESOURCE_FILES } from './filesResources';
import { LAYOUT_FILES } from './filesLayouts';
import { JAVA_CORE_FILES } from './filesJavaCore';
import { JAVA_SYSTEM_FILES } from './filesJavaSystem';
import { JAVA_UI_FILES } from './filesJavaUi';

export function getAllAndroidProjectFiles(
  target: BuildTarget = 'codeonthego'
): AndroidFileEntry[] {
  const sharedManifestAndProguard = GRADLE_AND_MANIFEST_FILES.filter(
    (f) =>
      f.path === 'app/proguard-rules.pro' ||
      f.path === 'app/src/main/AndroidManifest.xml'
  );

  const buildFiles =
    target === 'codeonthego'
      ? [...KOTLIN_DSL_GRADLE_FILES, ...sharedManifestAndProguard]
      : GRADLE_AND_MANIFEST_FILES;

  return [
    ...buildFiles,
    ...RESOURCE_FILES,
    ...LAYOUT_FILES,
    ...JAVA_CORE_FILES,
    ...JAVA_SYSTEM_FILES,
    ...JAVA_UI_FILES,
  ].sort((a, b) => a.path.localeCompare(b.path));
}

export function getProjectStats(files: AndroidFileEntry[]) {
  const javaCount = files.filter((f) => f.language === 'java').length;
  const xmlCount = files.filter((f) => f.language === 'xml').length;
  const gradleCount = files.filter(
    (f) =>
      f.language === 'gradle' ||
      f.language === 'properties' ||
      f.language === 'toml'
  ).length;
  const totalLines = files.reduce(
    (sum, f) => sum + f.content.split('\n').length,
    0
  );
  return {
    totalFiles: files.length,
    javaCount,
    xmlCount,
    gradleCount,
    totalLines,
  };
}

export async function downloadAndroidProjectZip(
  files: AndroidFileEntry[],
  target: BuildTarget = 'codeonthego'
): Promise<string> {
  const zip = new JSZip();

  // Write directly at ZIP root so mobile extractors (MIUI File Manager, ZArchiver)
  // don't double-nest StudyCore/StudyCore/ and hide settings.gradle.kts / app/.
  for (const file of files) {
    zip.file(file.path, file.content);
  }

  const filename =
    target === 'codeonthego'
      ? 'StudyCore-CodeOnTheGo-KotlinDSL.zip'
      : 'StudyCore-ZeroStudio-Android.zip';

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

export function downloadSingleFile(file: AndroidFileEntry): void {
  const fileName = file.path.split('/').pop() || 'file.txt';
  const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
