/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Activity, Sparkles } from "lucide-react";

interface CrawlMetricPoint {
  timestamp: string;
  progress: number;
  itemsFound: number;
  pagesCrawled: number;
}

interface CrawlStatsChartProps {
  history: CrawlMetricPoint[];
  isCrawling: boolean;
}

// Low-contrast placeholder data shown when on standby
const demoData = [
  { timestamp: "12:00:00", progress: 0, itemsFound: 0, pagesCrawled: 1 },
  { timestamp: "12:00:03", progress: 20, itemsFound: 3, pagesCrawled: 1 },
  { timestamp: "12:00:06", progress: 45, itemsFound: 8, pagesCrawled: 1 },
  { timestamp: "12:00:09", progress: 70, itemsFound: 13, pagesCrawled: 2 },
  { timestamp: "12:00:12", progress: 100, itemsFound: 19, pagesCrawled: 2 },
];

export default function CrawlStatsChart({ history, isCrawling }: CrawlStatsChartProps) {
  const hasData = history && history.length > 1;
  const chartData = hasData ? history : demoData;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs relative overflow-hidden" id="crawl-stats-telemetry-chart">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900 tracking-tight flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-indigo-600" />
            Extraction & Progress Telemetry
          </h3>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Real-time status tracking and crawler telemetry log stream
          </p>
        </div>

        {isCrawling ? (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 border border-emerald-100 text-emerald-700 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            Receiving Telemetry Packets
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 border border-gray-200 text-gray-500">
            Telemetry Feed Standby
          </span>
        )}
      </div>

      {/* Chart Visualization Canvas Frame */}
      <div className={`h-[180px] w-full transition-all relative ${!hasData ? "opacity-35" : "opacity-100"}`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="timestamp"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 9, fill: "#94a3b8", fontFamily: "monospace" }}
            />
            <YAxis
              yAxisId="left"
              domain={[0, 100]}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 9, fill: "#6366f1" }}
              label={{
                value: "Progress %",
                angle: -90,
                position: "insideLeft",
                style: { textAnchor: "middle", fontSize: 9, fill: "#6366f1", fontWeight: 550, dy: 10 },
              }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={["auto", "auto"]}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 9, fill: "#10b981" }}
              label={{
                value: "Items Extracted",
                angle: 90,
                position: "insideRight",
                style: { textAnchor: "middle", fontSize: 9, fill: "#10b981", fontWeight: 550, dy: -5 },
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "none",
                borderRadius: "12px",
                fontSize: "11px",
                color: "#f8fafc",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
              }}
              labelClassName="font-mono text-[10px] text-slate-400"
            />
            <Legend
              verticalAlign="bottom"
              height={24}
              iconSize={8}
              iconType="circle"
              wrapperStyle={{ fontSize: 10, pt: 8 }}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="progress"
              name="Crawl Progress %"
              stroke="#6366f1"
              strokeWidth={2}
              dot={hasData ? { r: 3, strokeWidth: 1 } : false}
              activeDot={{ r: 5 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="itemsFound"
              name="Items Extracted"
              stroke="#10b981"
              strokeWidth={2}
              dot={hasData ? { r: 3, strokeWidth: 1 } : false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>

        {/* Informative Overlay when Idle */}
        {!hasData && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 bg-transparent select-none pointer-events-none">
            <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-lg py-2.5 px-4 flex items-center gap-2 border border-slate-750 max-w-sm pointer-events-auto">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="text-left">
                <span className="block text-xs font-bold text-white leading-none">Awaiting Live Telemetry</span>
                <span className="block text-[10px] text-slate-300 mt-1 leading-snug">
                  Start the play cycle in the config controller to record coordinates and plot real-time curves.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
