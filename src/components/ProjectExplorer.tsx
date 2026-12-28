import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, Search } from 'lucide-react';
import { downloadSingleFile, getProjectStats } from '../android/projectBuilder';
import type { AndroidFileEntry, BuildTarget } from '../types';

interface ProjectExplorerProps {
  files: AndroidFileEntry[];
  buildTarget: BuildTarget;
  onSelectBuildTarget: (target: BuildTarget) => void;
  onExportZip: () => void;
  isExporting: boolean;
}

const CATEGORIES: Array<'All' | AndroidFileEntry['category']> = [
  'All',
  'Java Source',
  'XML Layouts',
  'Resources & Drawables',
  'Manifest & Config',
  'Gradle & Build',
  'Documentation',
];

export function ProjectExplorer({
  files,
  buildTarget,
  onSelectBuildTarget,
  onExportZip,
  isExporting,
}: ProjectExplorerProps) {
  const [selectedPath, setSelectedPath] = useState<string>(
    'app/src/main/java/com/studycore/app/restrictions/AppRestrictionManager.java'
  );
  const [category, setCategory] = useState<'All' | AndroidFileEntry['category']>('All');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => getProjectStats(files), [files]);

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return files.filter((file) => {
      if (category !== 'All' && file.category !== category) return false;
      if (!q) return true;
      return (
        file.path.toLowerCase().includes(q) ||
        file.description.toLowerCase().includes(q)
      );
    });
  }, [files, category, query]);

  const activeFile =
    files.find((f) => f.path === selectedPath) ||
    filteredFiles[0] ||
    files[0];

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked in restricted sandbox; ignore gracefully.
    }
  };

  const lines = activeFile ? activeFile.content.split('\n') : [];

  return (
    <div className="space-y-6">
      {/* Header summary strip */}
      <div className="flex flex-col gap-4 border-b border-[#242A38] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#E6E9F0]">
            Native Android Project Source
          </h1>
          <p className="mt-1 text-sm text-[#949FB5]">
            {stats.totalFiles} files · {stats.javaCount} Java classes · {stats.xmlCount} XML layouts & resources · {stats.totalLines.toLocaleString()} lines
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Gradle DSL format"
            className="inline-flex rounded-lg border border-[#242A38] bg-[#141821] p-1"
          >
            <button
              type="button"
              onClick={() => onSelectBuildTarget('codeonthego')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                buildTarget === 'codeonthego'
                  ? 'bg-[#5B8CFF] text-[#0B0E14] font-semibold'
                  : 'text-[#949FB5] hover:text-[#E6E9F0]'
              }`}
            >
              Code on the Go (.kts)
            </button>
            <button
              type="button"
              onClick={() => onSelectBuildTarget('zerostudio')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                buildTarget === 'zerostudio'
                  ? 'bg-[#5B8CFF] text-[#0B0E14] font-semibold'
                  : 'text-[#949FB5] hover:text-[#E6E9F0]'
              }`}
            >
              ZeroStudio (.gradle)
            </button>
          </div>
          <button
            type="button"
            onClick={onExportZip}
            disabled={isExporting}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#323A4D] bg-[#141821] px-4 py-2 text-xs font-semibold text-[#E6E9F0] whitespace-nowrap shrink-0 transition-colors hover:border-[#5B8CFF] hover:text-white disabled:opacity-60"
          >
            <Download className="h-4 w-4 text-[#5B8CFF]" aria-hidden="true" />
            <span>{isExporting ? 'Bundling ZIP...' : 'Download Complete ZIP'}</span>
          </button>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#1E2536] text-[#E6E9F0]'
                  : 'text-[#949FB5] hover:bg-[#141821] hover:text-[#E6E9F0]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Split Explorer Layout */}
      <div className="grid gap-5 lg:grid-cols-[340px_1fr] items-stretch">
        {/* File List Sidebar */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-[#242A38] bg-[#141821]">
          <div className="border-b border-[#242A38] p-3">
            <div className="relative">
              <Search
                className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#667188]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Java, XML, Gradle..."
                className="w-full rounded-lg border border-[#242A38] bg-[#0D0F14] py-2 pl-8 pr-3 text-xs text-[#E6E9F0] placeholder-[#667188]"
              />
            </div>
          </div>

          <div className="subtle-scroll max-h-[620px] flex-1 overflow-y-auto divide-y divide-[#242A38]/60">
            {filteredFiles.length === 0 ? (
              <div className="p-5 text-xs text-[#667188]">
                No files match “{query}”. Clear your filter to view all project files.
              </div>
            ) : (
              filteredFiles.map((file) => {
                const fileName = file.path.split('/').pop() || file.path;
                const dirPath = file.path.includes('/')
                  ? file.path.slice(0, file.path.lastIndexOf('/'))
                  : 'root';
                const active = activeFile?.path === file.path;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedPath(file.path)}
                    className={`flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors ${
                      active
                        ? 'bg-[#1D2434] text-[#E6E9F0]'
                        : 'text-[#949FB5] hover:bg-[#181D28]'
                    }`}
                  >
                    <FileCode2
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        active ? 'text-[#5B8CFF]' : 'text-[#667188]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-mono text-xs font-medium">
                        {fileName}
                      </div>
                      <div className="truncate text-[10px] text-[#667188]">
                        {dirPath}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Code Viewer Pane */}
        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#242A38] bg-[#0B0D12]">
          {activeFile && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242A38] bg-[#141821] px-4 py-3">
                <div className="min-w-0">
                  <div className="truncate font-mono text-xs font-semibold text-[#E6E9F0]">
                    {activeFile.path}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#949FB5]">
                    {activeFile.description}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#242A38] bg-[#1A1F2B] px-3 py-1.5 text-xs font-medium text-[#E6E9F0] transition-colors hover:border-[#323A4D]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadSingleFile(activeFile)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#242A38] bg-[#1A1F2B] px-3 py-1.5 text-xs font-medium text-[#E6E9F0] transition-colors hover:border-[#323A4D]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save file</span>
                  </button>
                </div>
              </div>

              <div className="subtle-scroll max-h-[620px] flex-1 overflow-auto p-4">
                <pre className="font-mono text-xs leading-6 text-[#D2D8E6]">
                  <code>
                    {lines.map((line, idx) => (
                      <div key={idx} className="table-row">
                        <span className="table-cell select-none pr-4 text-right text-[#4E586E] tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="table-cell whitespace-pre">{line || ' '}</span>
                      </div>
                    ))}
                  </code>
                </pre>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
