import type { StudySession, Subject } from '../types';

interface CircularRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}

export function CircularRing({
  progress,
  size = 180,
  strokeWidth = 10,
  color = '#5B8CFF',
  trackColor = '#1E2432',
  children,
}: CircularRingProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - clamped);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  );
}

interface WeeklyBarChartProps {
  data: Array<{ label: string; minutes: number; isToday?: boolean }>;
  accentColor?: string;
  height?: number;
}

export function WeeklyBarChart({
  data,
  accentColor = '#5B8CFF',
  height = 120,
}: WeeklyBarChartProps) {
  const maxVal = Math.max(60, ...data.map((d) => d.minutes));

  return (
    <div className="w-full">
      <div
        className="grid grid-cols-7 items-end gap-2"
        style={{ height }}
      >
        {data.map((d, idx) => {
          const pct = Math.max(6, Math.round((d.minutes / maxVal) * 100));
          return (
            <div
              key={`${d.label}-${idx}`}
              className="flex h-full flex-col items-center justify-end gap-1.5"
              title={`${d.label}: ${d.minutes}m`}
            >
              <div className="relative flex w-full flex-1 items-end rounded-md bg-[#1A1F2B]">
                <div
                  className="w-full rounded-md transition-opacity"
                  style={{
                    height: `${pct}%`,
                    backgroundColor: d.minutes > 0 ? (d.isToday ? '#8B6CFF' : accentColor) : '#262C3B',
                  }}
                />
              </div>
              <span
                className={`text-[10px] tabular-nums ${
                  d.isToday ? 'font-semibold text-[#E6E9F0]' : 'text-[#667188]'
                }`}
              >
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface MonthlyTrendChartProps {
  sessions: StudySession[];
}

export function MonthlyTrendChart({ sessions }: MonthlyTrendChartProps) {
  const weeks = [3, 2, 1, 0].map((weeksAgo) => {
    const now = new Date();
    now.setHours(23, 59, 59, 999);
    const end = now.getTime() - weeksAgo * 7 * 86400000;
    const start = end - 7 * 86400000;
    const mins = sessions
      .filter((s) => s.startedAtEpoch >= start && s.startedAtEpoch <= end)
      .reduce((sum, s) => sum + Math.round(s.actualDurationSec / 60), 0);
    return {
      label: weeksAgo === 0 ? 'This wk' : `-${weeksAgo}w`,
      minutes: mins,
    };
  });

  const maxVal = Math.max(120, ...weeks.map((w) => w.minutes));
  const width = 280;
  const height = 84;
  const points = weeks.map((w, i) => {
    const x = 18 + (i * (width - 36)) / Math.max(1, weeks.length - 1);
    const y = height - 18 - (w.minutes / maxVal) * (height - 28);
    return { x, y, ...w };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" aria-label="Monthly study trend">
        <line x1="12" y1={height - 18} x2={width - 12} y2={height - 18} stroke="#242A38" strokeWidth="1" />
        <path d={linePath} fill="none" stroke="#8B6CFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="3.5" fill="#0D0F14" stroke="#8B6CFF" strokeWidth="2" />
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              fill="#667188"
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

interface StreakCalendarProps {
  sessions: StudySession[];
}

export function StreakCalendar({ sessions }: StreakCalendarProps) {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const base = todayStart.getTime();
  const dayMs = 86400000;

  const cells = Array.from({ length: 28 }, (_, i) => {
    const daysAgo = 27 - i;
    const from = base - daysAgo * dayMs;
    const to = from + dayMs;
    const mins = sessions
      .filter((s) => s.startedAtEpoch >= from && s.startedAtEpoch < to)
      .reduce((sum, s) => sum + Math.round(s.actualDurationSec / 60), 0);
    return { daysAgo, mins };
  });

  const colorFor = (mins: number) => {
    if (mins === 0) return '#1A1F2B';
    if (mins < 40) return '#2B4275';
    if (mins < 90) return '#4369C2';
    return '#5B8CFF';
  };

  return (
    <div className="grid grid-cols-7 gap-1.5" aria-label="28-day study calendar">
      {cells.map((cell) => (
        <div
          key={cell.daysAgo}
          className="aspect-square rounded-[5px]"
          style={{ backgroundColor: colorFor(cell.mins) }}
          title={
            cell.daysAgo === 0
              ? `Today: ${cell.mins}m`
              : `${cell.daysAgo}d ago: ${cell.mins}m`
          }
        />
      ))}
    </div>
  );
}

interface SubjectComparisonProps {
  subjects: Subject[];
  sessions: StudySession[];
}

export function SubjectComparisonBars({
  subjects,
  sessions,
}: SubjectComparisonProps) {
  const rows = subjects.map((subject) => {
    const mins = sessions
      .filter((s) => s.subjectId === subject.id)
      .reduce((sum, s) => sum + Math.round(s.actualDurationSec / 60), 0);
    return { subject, mins };
  });
  const sorted = [...rows].sort((a, b) => b.mins - a.mins);
  const maxMins = Math.max(60, ...sorted.map((r) => r.mins));

  return (
    <div className="space-y-2.5">
      {sorted.map(({ subject, mins }) => {
        const hrs = (mins / 60).toFixed(1);
        const pct = Math.max(4, Math.round((mins / maxMins) * 100));
        return (
          <div key={subject.id} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#E6E9F0] truncate pr-2">{subject.name}</span>
              <span className="font-mono tabular-nums text-[#949FB5] shrink-0">
                {hrs}h
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#1A1F2B]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${pct}%`,
                  backgroundColor: subject.colorHex,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
