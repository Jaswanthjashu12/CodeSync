import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { LeetCodeDailyActivity, LeetCodeTopicStat } from '../../types';

const DIFFICULTY_COLORS = {
  Easy: '#10b981',
  Medium: '#f59e0b',
  Hard: '#f43f5e',
};

export function DifficultyBreakdownChart({
  easy,
  medium,
  hard,
}: {
  easy: number;
  medium: number;
  hard: number;
}) {
  const total = easy + medium + hard;
  const data = [
    { name: 'Easy', value: easy, color: DIFFICULTY_COLORS.Easy },
    { name: 'Medium', value: medium, color: DIFFICULTY_COLORS.Medium },
    { name: 'Hard', value: hard, color: DIFFICULTY_COLORS.Hard },
  ];

  if (total === 0) {
    return (
      <div className="flex h-52 items-center justify-center text-xs text-slate-400">
        No solved problems recorded yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="h-48 w-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={76}
              paddingAngle={4}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#111520',
                borderColor: '#232a3b',
                borderRadius: '10px',
                fontSize: '12px',
                color: '#f1f5f9',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-1 flex-col gap-3 w-full">
        {data.map((item) => {
          const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <div key={item.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-200">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-mono text-slate-300">
                  {item.value} <span className="text-slate-500">({pct}%)</span>
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surfaceElevated">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TopicPerformanceChart({
  topics,
  selectedTagSlug,
  onSelectTopic,
}: {
  topics: LeetCodeTopicStat[];
  selectedTagSlug?: string | null;
  onSelectTopic?: (topic: LeetCodeTopicStat) => void;
}) {
  const top = topics.slice(0, 10);

  if (top.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-xs text-slate-400">
        Topic-wise breakdown is unavailable for this profile.
      </div>
    );
  }

  const handleBarChartClick = (state: { activePayload?: Array<{ payload?: LeetCodeTopicStat }> } | null) => {
    const picked = state?.activePayload?.[0]?.payload;
    if (picked && onSelectTopic) {
      onSelectTopic(picked);
    }
  };

  return (
    <div className="space-y-3">
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={top}
            layout="vertical"
            margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
            onClick={handleBarChartClick}
            className={onSelectTopic ? 'cursor-pointer' : undefined}
          >
            <CartesianGrid stroke="#1e2536" strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" stroke="#64748b" fontSize={11} />
            <YAxis
              type="category"
              dataKey="tagName"
              width={115}
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(99, 102, 241, 0.08)' }}
              contentStyle={{
                backgroundColor: '#111520',
                borderColor: '#232a3b',
                borderRadius: '10px',
                fontSize: '12px',
                color: '#f1f5f9',
              }}
            />
            <Bar
              dataKey="problemsSolved"
              name="Problems Solved"
              radius={[0, 6, 6, 0]}
              cursor={onSelectTopic ? 'pointer' : undefined}
              onClick={(barData) => {
                const payload = (barData as { payload?: LeetCodeTopicStat } | undefined)?.payload;
                if (payload && onSelectTopic) {
                  onSelectTopic(payload);
                }
              }}
            >
              {top.map((entry) => {
                const isSelected = selectedTagSlug === entry.tagSlug;
                return (
                  <Cell
                    key={entry.tagSlug}
                    fill={isSelected ? '#22d3ee' : '#6366f1'}
                    stroke={isSelected ? '#67e8f9' : 'none'}
                    strokeWidth={isSelected ? 1 : 0}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {onSelectTopic ? (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="mr-1 text-[10px] font-medium text-slate-400">
            Click a bar or tag:
          </span>
          {top.map((topic) => {
            const active = selectedTagSlug === topic.tagSlug;
            return (
              <button
                key={topic.tagSlug}
                type="button"
                onClick={() => onSelectTopic(topic)}
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium transition ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                    : 'border-borderSubtle bg-canvas text-slate-300 hover:border-indigo-500/50 hover:text-white'
                }`}
              >
                {topic.tagName} <span className="text-slate-400">({topic.problemsSolved})</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function CombinedActivityChart({
  leetcodeActivity,
  githubActivity,
}: {
  leetcodeActivity: LeetCodeDailyActivity[];
  githubActivity: Array<{ date: string; count: number }>;
}) {
  const merged = new Map<string, { date: string; leetcode: number; github: number }>();

  const cutoff = new Date();
  cutoff.setUTCDate(cutoff.getUTCDate() - 30);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  for (let i = 0; i <= 30; i++) {
    const d = new Date(cutoff);
    d.setUTCDate(cutoff.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    merged.set(key, { date: key.slice(5), leetcode: 0, github: 0 });
  }

  for (const item of leetcodeActivity) {
    if (item.date >= cutoffStr) {
      const existing = merged.get(item.date);
      if (existing) existing.leetcode += item.count;
    }
  }

  for (const item of githubActivity) {
    if (item.date >= cutoffStr) {
      const existing = merged.get(item.date);
      if (existing) existing.github += item.count;
    }
  }

  const chartData = Array.from(merged.values());
  const hasAnyData = chartData.some((d) => d.leetcode > 0 || d.github > 0);

  if (!hasAnyData) {
    return (
      <div className="flex h-60 items-center justify-center text-xs text-slate-400">
        No activity recorded in the last 30 days from connected accounts.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="lcFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="ghFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1e2536" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" stroke="#64748b" fontSize={11} minTickGap={18} />
          <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#111520',
              borderColor: '#232a3b',
              borderRadius: '10px',
              fontSize: '12px',
              color: '#f1f5f9',
            }}
          />
          <Area
            type="monotone"
            dataKey="leetcode"
            name="LeetCode Submissions"
            stroke="#22d3ee"
            strokeWidth={2}
            fill="url(#lcFill)"
          />
          <Area
            type="monotone"
            dataKey="github"
            name="GitHub Contributions"
            stroke="#6366f1"
            strokeWidth={2}
            fill="url(#ghFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LanguageDistributionChart({
  languages,
}: {
  languages: Array<{ name: string; count: number }>;
}) {
  const top = languages.slice(0, 7);
  if (top.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center text-xs text-slate-400">
        No repository language statistics available yet.
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={top} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="#1e2536" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
          <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#111520',
              borderColor: '#232a3b',
              borderRadius: '10px',
              fontSize: '12px',
              color: '#f1f5f9',
            }}
          />
          <Bar dataKey="count" name="Repositories" fill="#22d3ee" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
