"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PlatformComparisonDTO } from "@/types/domain";

export function PlatformCharts({ data }: { data: PlatformComparisonDTO[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="studio-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-editorial text-lg font-semibold text-[#12211d]">
              Total Views by Platform
            </h3>
            <p className="text-xs text-[#6e7773]">Based on manually entered metrics</p>
          </div>
          <span className="rounded-lg bg-[#eef7f4] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0f5c4d]">
            Reach
          </span>
        </div>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e5dfd2" vertical={false} />
              <XAxis
                dataKey="platform"
                tick={{ fontSize: 11, fill: "#4f5d58" }}
                axisLine={{ stroke: "#dcd5c6" }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#4f5d58" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fcfbf8",
                  borderColor: "#dcd5c6",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="totalViews" name="Views" fill="#0f5c4d" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="studio-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-editorial text-lg font-semibold text-[#12211d]">
              Average Engagement Rate (%)
            </h3>
            <p className="text-xs text-[#6e7773]">
              ((Likes + Comments + Shares) / Views) × 100
            </p>
          </div>
          <span className="rounded-lg bg-[#fdf2ee] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#c25e3a]">
            Resonance
          </span>
        </div>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e5dfd2" vertical={false} />
              <XAxis
                dataKey="platform"
                tick={{ fontSize: 11, fill: "#4f5d58" }}
                axisLine={{ stroke: "#dcd5c6" }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#4f5d58" }}
                unit="%"
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fcfbf8",
                  borderColor: "#dcd5c6",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar
                dataKey="avgEngagementRate"
                name="Avg Engagement %"
                fill="#c25e3a"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
