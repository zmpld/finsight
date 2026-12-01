// app/dashboard/CashFlowChart.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from "recharts";
import { TrendingUp } from "lucide-react";

type RangeKey = "7d" | "30d" | "90d" | "month" | "year" | "all";
type Group = "day" | "week" | "month";

const RANGES: { id: RangeKey; label: string }[] = [
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
  { id: "month", label: "This month" },
  { id: "year", label: "This year" },
  { id: "all", label: "All time" },
];

const GROUPS: { id: Group; label: string }[] = [
  { id: "day", label: "Daily" },
  { id: "week", label: "Weekly" },
  { id: "month", label: "Monthly" },
];

// The grouping that reads best for each range
const DEFAULT_GROUP: Record<RangeKey, Group> = {
  "7d": "day",
  "30d": "day",
  "90d": "week",
  month: "day",
  year: "month",
  all: "month",
};

const AXIS_TICK = { fill: "var(--chart-axis)", fontSize: 12 };

/* ------------------------- date helpers (all UTC, 'YYYY-MM-DD') ------------------------- */
const DAY_MS = 86_400_000;
const toMs = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const addDays = (s: string, n: number) => fromMs(toMs(s) + n * DAY_MS);
const daysInclusive = (a: string, b: string) =>
  Math.round((toMs(b) - toMs(a)) / DAY_MS) + 1;
// Weeks start on Monday
const weekStart = (s: string) => {
  const dow = (new Date(toMs(s)).getUTCDay() + 6) % 7;
  return fromMs(toMs(s) - dow * DAY_MS);
};

const keyOf = (date: string, group: Group) =>
  group === "day"
    ? date
    : group === "week"
      ? weekStart(date)
      : `${date.slice(0, 7)}-01`;

function rangeBounds(
  range: RangeKey,
  today: string,
  earliest: string | null,
): [string, string] {
  switch (range) {
    case "7d":
      return [addDays(today, -6), today];
    case "30d":
      return [addDays(today, -29), today];
    case "90d":
      return [addDays(today, -89), today];
    case "month":
      return [`${today.slice(0, 7)}-01`, today];
    case "year":
      return [`${today.slice(0, 4)}-01-01`, today];
    default:
      return [earliest ?? addDays(today, -29), today];
  }
}

function buildKeys(start: string, end: string, group: Group): string[] {
  const keys: string[] = [];
  if (group === "day") {
    for (let d = start; d <= end; d = addDays(d, 1)) keys.push(d);
  } else if (group === "week") {
    for (let d = weekStart(start); d <= end; d = addDays(d, 7)) keys.push(d);
  } else {
    let y = Number(start.slice(0, 4));
    let m = Number(start.slice(5, 7));
    const endKey = `${end.slice(0, 7)}-01`;
    for (;;) {
      const k = `${y}-${String(m).padStart(2, "0")}-01`;
      keys.push(k);
      if (k >= endKey) break;
      m += 1;
      if (m > 12) {
        m = 1;
        y += 1;
      }
    }
  }
  return keys;
}

const fmtDate = (s: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(toMs(s)).toLocaleDateString("en-PH", { ...opts, timeZone: "UTC" });

const shortLabel = (key: string, group: Group) =>
  group === "month"
    ? fmtDate(key, { month: "short", year: "2-digit" })
    : fmtDate(key, { month: "short", day: "numeric" });

const fullLabel = (key: string, group: Group) => {
  if (group === "day")
    return fmtDate(key, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  if (group === "week") {
    return `Week of ${fmtDate(key, { month: "short", day: "numeric" })} to ${fmtDate(addDays(key, 6), { month: "short", day: "numeric" })}`;
  }
  return fmtDate(key, { month: "long", year: "numeric" });
};

const formatPeso = (v: number) =>
  `₱${Math.abs(v).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const compactPeso = (v: number) =>
  `${v < 0 ? "-" : ""}₱${new Intl.NumberFormat("en-PH", { notation: "compact", maximumFractionDigits: 1 }).format(Math.abs(v))}`;
const round2 = (n: number) => Math.round(n * 100) / 100;

/* ------------------------------------ UI bits ------------------------------------ */
function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  isDisabled,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  isDisabled?: (v: T) => boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 rounded-lg border border-sage-200 bg-sage-50 p-1"
    >
      {options.map((o) => {
        const disabled = isDisabled?.(o.id) ?? false;
        const active = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-matcha-400 disabled:cursor-not-allowed disabled:opacity-40 ${
              active
                ? "bg-sage-200 text-sage-900"
                : "text-sage-600 hover:text-sage-800"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="rounded-lg border border-sage-200 bg-sage-50/60 px-4 py-3">
      <p className="text-xs text-sage-600">{label}</p>
      <p
        className={`mt-1 truncate text-lg font-semibold tabular-nums ${tone ?? "text-sage-900"}`}
      >
        {value}
      </p>
    </div>
  );
}

function TrendTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload as { full: string };
  return (
    <div className="min-w-[190px] rounded-lg border border-sage-300 bg-surface px-3 py-2.5 text-xs shadow-lg">
      <p className="mb-2 font-semibold text-sage-900">{point.full}</p>
      <div className="space-y-1.5">
        {payload.map((p: any) => (
          <div
            key={p.dataKey}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-2 text-sage-600">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: p.stroke }}
              />
              {p.name}
            </span>
            <span className="font-medium tabular-nums text-sage-900">
              {p.value < 0 ? "-" : ""}
              {formatPeso(p.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------- component ----------------------------------- */
export default function CashFlowChart({
  transactions,
  today,
}: {
  transactions: {
    type: string;
    amount: number | string;
    transaction_date: string | null;
  }[];
  today: string; // 'YYYY-MM-DD' in Manila time, from the server
}) {
  const [mounted, setMounted] = useState(false);
  const [range, setRange] = useState<RangeKey>("30d");
  const [groupChoice, setGroupChoice] = useState<Group | null>(null);
  const [showNet, setShowNet] = useState(true);

  useEffect(() => setMounted(true), []);

  const earliest = useMemo(() => {
    let min: string | null = null;
    for (const t of transactions) {
      const d = t.transaction_date;
      if (d && (min === null || d < min)) min = d;
    }
    return min;
  }, [transactions]);

  const [start, end] = rangeBounds(range, today, earliest);
  const span = daysInclusive(start, end);

  // Only offer groupings that make sense for the length of the range
  const groupAllowed = (g: Group) =>
    g === "day" ? span <= 92 : g === "week" ? span >= 14 : span >= 28;
  const group: Group =
    groupChoice && groupAllowed(groupChoice)
      ? groupChoice
      : groupAllowed(DEFAULT_GROUP[range])
        ? DEFAULT_GROUP[range]
        : (GROUPS.find((g) => groupAllowed(g.id))?.id ?? "day");

  const { points, totals } = useMemo(() => {
    const income: Record<string, number> = {};
    const expense: Record<string, number> = {};
    let totalIncome = 0;
    let totalExpense = 0;

    for (const t of transactions) {
      const d = t.transaction_date;
      if (!d || d < start || d > end) continue;
      const amount = Number(t.amount) || 0;
      const key = keyOf(d, group);
      if (t.type === "income") {
        income[key] = (income[key] ?? 0) + amount;
        totalIncome += amount;
      } else if (t.type === "expense") {
        expense[key] = (expense[key] ?? 0) + amount;
        totalExpense += amount;
      }
    }

    const keys = buildKeys(start, end, group);
    const pts = keys.map((k) => {
      const inc = round2(income[k] ?? 0);
      const exp = round2(expense[k] ?? 0);
      return {
        key: k,
        label: shortLabel(k, group),
        full: fullLabel(k, group),
        Income: inc,
        Expenses: exp,
        Net: round2(inc - exp),
      };
    });

    return {
      points: pts,
      totals: {
        income: round2(totalIncome),
        expense: round2(totalExpense),
        net: round2(totalIncome - totalExpense),
        hasData: totalIncome > 0 || totalExpense > 0,
      },
    };
  }, [transactions, start, end, group]);

  const avgDaily = totals.expense / Math.max(span, 1);

  return (
    <section className="glass rounded-xl border border-sage-200 bg-surface/60">
      <header className="flex items-center gap-3 border-b border-sage-200 px-5 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sage-200 text-sage-700">
          <TrendingUp className="h-[18px] w-[18px]" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-sage-900">
            Cash flow trend
          </h2>
          <p className="mt-0.5 text-xs text-sage-600">
            Income vs expenses over time. Uses its own range, independent of the
            date filter above.
          </p>
        </div>
      </header>

      <div className="space-y-5 p-5">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            label="Date range"
            options={RANGES}
            value={range}
            onChange={(v) => {
              setRange(v);
              setGroupChoice(null);
            }}
          />
          <Segmented
            label="Group by"
            options={GROUPS}
            value={group}
            onChange={setGroupChoice}
            isDisabled={(g) => !groupAllowed(g)}
          />
          <button
            type="button"
            aria-pressed={showNet}
            onClick={() => setShowNet((v) => !v)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-matcha-400 ${
              showNet
                ? "border-matcha-500 bg-matcha-500/10 text-matcha-700"
                : "border-sage-200 bg-sage-50 text-sage-600 hover:text-sage-800"
            }`}
          >
            Net line
          </button>
        </div>

        {/* Summary for the selected range */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat
            label="Income"
            value={formatPeso(totals.income)}
            tone="text-emerald-700"
          />
          <Stat
            label="Expenses"
            value={formatPeso(totals.expense)}
            tone="text-red-700"
          />
          <Stat
            label="Net"
            value={`${totals.net < 0 ? "-" : ""}${formatPeso(totals.net)}`}
            tone={totals.net < 0 ? "text-red-700" : "text-emerald-700"}
          />
          <Stat label="Avg. daily spend" value={formatPeso(avgDaily)} />
        </div>

        {/* Chart */}
        {!mounted ? (
          <div className="h-72 w-full animate-pulse rounded-md bg-sage-200/70" />
        ) : !totals.hasData ? (
          <div className="flex h-72 items-center justify-center rounded-lg border border-dashed border-sage-300 px-6 text-center text-sm text-sage-500">
            No transactions in this range. Try a longer range.
          </div>
        ) : (
          <div
            className="h-72 w-full"
            role="img"
            aria-label="Line chart of income and expenses over the selected range"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={points}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={{ stroke: "var(--chart-grid)" }}
                  tickMargin={8}
                  interval="preserveStartEnd"
                  minTickGap={28}
                />
                <YAxis
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  width={60}
                  tickFormatter={(v) => compactPeso(v)}
                />
                <Tooltip
                  content={<TrendTooltip />}
                  cursor={{ stroke: "var(--chart-grid)", strokeWidth: 1 }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{
                    fontSize: 12,
                    paddingTop: 12,
                    color: "var(--chart-legend)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="Income"
                  stroke="var(--chart-income)"
                  strokeWidth={2.5}
                  dot={
                    points.length <= 16
                      ? { r: 3, strokeWidth: 0, fill: "var(--chart-income)" }
                      : false
                  }
                  activeDot={{ r: 5 }}
                  animationDuration={600}
                />
                <Line
                  type="monotone"
                  dataKey="Expenses"
                  stroke="var(--chart-expense)"
                  strokeWidth={2.5}
                  dot={
                    points.length <= 16
                      ? { r: 3, strokeWidth: 0, fill: "var(--chart-expense)" }
                      : false
                  }
                  activeDot={{ r: 5 }}
                  animationDuration={600}
                />
                {showNet && (
                  <Line
                    type="monotone"
                    dataKey="Net"
                    stroke="var(--chart-net)"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={false}
                    activeDot={{ r: 4 }}
                    animationDuration={600}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
