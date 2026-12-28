import { Download } from 'lucide-react';
import type { WorkbenchView } from '../types';

interface TopBarProps {
  activeView: WorkbenchView;
  onSelectView: (view: WorkbenchView) => void;
  onExportZip: () => void;
  isExporting: boolean;
}

export function TopBar({
  activeView,
  onSelectView,
  onExportZip,
  isExporting,
}: TopBarProps) {
  const navItems: Array<{ id: WorkbenchView; label: string }> = [
    { id: 'simulator', label: 'Simulator' },
    { id: 'explorer', label: 'Source Explorer' },
    { id: 'guide', label: 'Build Guide' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#242A38] bg-[#0D0F14]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('simulator')}
          className="whitespace-nowrap shrink-0 text-lg font-bold tracking-tight text-[#E6E9F0] transition-colors hover:text-white"
        >
          StudyCore
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#E6E9F0]'
                    : 'text-[#949FB5] hover:text-[#E6E9F0]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#5B8CFF]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={onExportZip}
          disabled={isExporting}
          className="inline-flex items-center gap-2 rounded-lg bg-[#5B8CFF] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B0E14] whitespace-nowrap shrink-0 transition-colors hover:bg-[#76A0FF] disabled:opacity-60"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{isExporting ? 'Exporting...' : 'Export Android ZIP'}</span>
        </button>
      </div>
    </header>
  );
}
