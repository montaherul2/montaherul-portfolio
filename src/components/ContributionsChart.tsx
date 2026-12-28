import { useMemo } from "react";
import { Activity, Flame, CalendarCheck2, Trophy } from "lucide-react";

export interface ContributionEvent {
  created_at: string;
  type: string;
  payload?: {
    size?: number;
    distinct_size?: number;
    commits?: unknown[];
    action?: string;
  };
}

const WEEKS = 12;
const DAY = 24 * 60 * 60 * 1000;

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function eventWeight(ev: ContributionEvent): number {
  if (ev.type === "PushEvent") {
    if (typeof ev.payload?.size === "number") return Math.max(1, ev.payload.size);
    if (typeof ev.payload?.distinct_size === "number") return Math.max(1, ev.payload.distinct_size);
    const n = Array.isArray(ev.payload?.commits) ? ev.payload.commits.length : 0;
    return Math.max(1, n);
  }
  return 1;
}

const LEVEL_BG = [
  "rgba(255,255,255,0.05)",
  "rgba(0,229,255,0.22)",
  "rgba(0,229,255,0.45)",
  "rgba(0,229,255,0.72)",
  "#7c3aed",
];

function levelFor(count: number, max: number): number {
  if (count <= 0) return 0;
  if (max <= 1) return 1;
  const ratio = count / max;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.8) return 3;
  return 4;
}

export default function ContributionsChart({ events }: { events: ContributionEvent[] }) {
  const { grid, stats, months } = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ev of events) {
      const d = new Date(ev.created_at);
      const key = dateKey(d);
      counts.set(key, (counts.get(key) ?? 0) + eventWeight(ev));
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // Align the grid to whole Sun–Sat weeks ending this Saturday
    const endSaturday = new Date(today.getTime() + (6 - today.getDay()) * DAY);
    const start = new Date(endSaturday.getTime() - (WEEKS * 7 - 1) * DAY);

    const gridCells: { key: string; date: Date; count: number; future: boolean }[][] = [];
    const monthLabels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    for (let col = 0; col < WEEKS; col++) {
      const week: { key: string; date: Date; count: number; future: boolean }[] = [];
      for (let row = 0; row < 7; row++) {
        const date = new Date(start.getTime() + (col * 7 + row) * DAY);
        week.push({
          key: dateKey(date),
          date,
          count: counts.get(dateKey(date)) ?? 0,
          future: date.getTime() > today.getTime(),
        });
      }
      gridCells.push(week);
      const firstOfCol = week[0].date;
      if (firstOfCol.getMonth() !== lastMonth) {
        monthLabels.push({
          col,
          label: firstOfCol.toLocaleDateString("en-US", { month: "short" }),
        });
        lastMonth = firstOfCol.getMonth();
      }
    }

    // Stats over the visible range
    let total = 0;
    let activeDays = 0;
    let bestCount = 0;
    let bestDate: Date | null = null;
    let longestStreak = 0;
    let running = 0;
    for (let i = 0; i < WEEKS * 7; i++) {
      const d = new Date(start.getTime() + i * DAY);
      if (d.getTime() > today.getTime()) break;
      const c = counts.get(dateKey(d)) ?? 0;
      total += c;
      if (c > 0) {
        activeDays++;
        running++;
        longestStreak = Math.max(longestStreak, running);
        if (c > bestCount) {
          bestCount = c;
          bestDate = d;
        }
      } else {
        running = 0;
      }
    }
    // Current streak: walk back from today (or yesterday if today is quiet so far)
    let currentStreak = 0;
    let cursor = new Date(today);
    if ((counts.get(dateKey(cursor)) ?? 0) === 0) cursor = new Date(cursor.getTime() - DAY);
    while ((counts.get(dateKey(cursor)) ?? 0) > 0) {
      currentStreak++;
      cursor = new Date(cursor.getTime() - DAY);
    }

    return {
      grid: gridCells,
      months: monthLabels,
      stats: { total, activeDays, longestStreak, currentStreak, bestCount, bestDate },
    };
  }, [events]);

  const maxCount = useMemo(() => Math.max(1, ...grid.flat().map((c) => c.count)), [grid]);

  const statItems = [
    { icon: Activity, value: stats.total.toLocaleString(), label: "Contributions · 12 wks" },
    { icon: CalendarCheck2, value: String(stats.activeDays), label: "Active days" },
    { icon: Flame, value: `${stats.currentStreak}d`, label: "Current streak" },
    { icon: Trophy, value: `${stats.longestStreak}d`, label: "Longest streak" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-display mt-1 text-xl font-bold text-ink">Contribution activity</h3>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Every public push, pull request, issue, fork and creation from the last 12 weeks, plotted like
            GitHub’s own contribution calendar.
          </p>
        </div>
        {stats.bestDate && (
          <p className="font-mono text-[11px] text-muted">
            Best day:{" "}
            <span className="text-accent">
              {stats.bestCount} ·{" "}
              {stats.bestDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
          </p>
        )}
      </div>

      <div className="mt-6 overflow-x-auto pb-1">
        <div className="min-w-[560px]">
          {/* month labels */}
          <div className="relative mb-2 ml-9 h-4">
            {months.map((m) => (
              <span
                key={`${m.col}-${m.label}`}
                className="font-mono absolute text-[10px] text-muted"
                style={{ left: `calc(${(m.col / WEEKS) * 100}% + 2px)` }}
              >
                {m.label}
              </span>
            ))}
          </div>
          <div className="flex gap-3">
            {/* weekday labels */}
            <div className="flex w-6 shrink-0 flex-col justify-between py-0.5 text-right">
              {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
                <span key={i} className="font-mono h-3 text-[9px] leading-3 text-muted/80">
                  {d}
                </span>
              ))}
            </div>
            {/* grid: 12 week-columns × 7 days, GitHub-style */}
            <div className="grid flex-1 grid-cols-12 gap-[3px]">
              {grid.map((week, col) => (
                <div key={col} className="grid grid-rows-7 gap-[3px]">
                  {week.map((cell) => {
                    const level = levelFor(cell.count, maxCount);
                    return (
                      <div
                        key={cell.key}
                        title={`${cell.count} contribution${cell.count === 1 ? "" : "s"} · ${cell.date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}`}
                        className="aspect-square w-full rounded-[3px]"
                        style={{
                          background: cell.future ? "transparent" : LEVEL_BG[level],
                          opacity: cell.future ? 0 : 1,
                          boxShadow: level === 4 ? "0 0 8px rgba(124,58,237,0.55)" : "none",
                          border: "1px solid rgba(255,255,255,0.04)",
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-1.5">
        <span className="font-mono mr-1 text-[10px] text-muted">Less</span>
        {LEVEL_BG.map((bg, i) => (
          <span key={i} className="h-2.5 w-2.5 rounded-[3px]" style={{ background: bg }} />
        ))}
        <span className="font-mono ml-1 text-[10px] text-muted">More</span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/8 pt-6 sm:grid-cols-4">
        {statItems.map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3.5 text-center">
            <p className="font-display flex items-center justify-center gap-1.5 text-xl font-bold text-ink">
              <s.icon size={15} className="text-accent" /> {s.value}
            </p>
            <p className="font-mono mt-1 text-[10px] tracking-wider text-muted uppercase">{s.label}</p>
          </div>
        ))}
      </div>

      <p className="mt-5 text-[11px] leading-relaxed text-muted/70">
        Built live from GitHub’s public Events API. GitHub’s full-year contribution calendar (including private
        work) requires account-authenticated GraphQL access, which can’t be embedded safely in a public static
        site — so this chart reflects all public activity from the last ~90 days.
      </p>
    </div>
  );
}
