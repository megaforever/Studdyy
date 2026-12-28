import JSZip from 'jszip';
import type { AndroidFileEntry } from '../types';
import { GRADLE_AND_MANIFEST_FILES } from './filesGradleAndManifest';
import { RESOURCE_FILES } from './filesResources';
import { LAYOUT_FILES } from './filesLayouts';
import { JAVA_CORE_FILES } from './filesJavaCore';
import { JAVA_SYSTEM_FILES } from './filesJavaSystem';
import { JAVA_UI_FILES } from './filesJavaUi';

export function getAllAndroidProjectFiles(): AndroidFileEntry[] {
  return [
    ...GRADLE_AND_MANIFEST_FILES,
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
    (f) => f.language === 'gradle' || f.language === 'properties'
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
  files: AndroidFileEntry[]
): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('StudyCore');
  if (!root) return;

  for (const file of files) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'StudyCore-ZeroStudio-Android.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
