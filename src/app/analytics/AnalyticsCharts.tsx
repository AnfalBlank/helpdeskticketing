"use client";

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Line,
  LineChart,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { Activity } from "lucide-react";

const COLORS = ["#2563eb", "#6366f1", "#8b5cf6", "#0ea5e9", "#94a3b8", "#10b981"];

export default function AnalyticsCharts({
  trend,
  categories,
  slaTrend
}: {
  trend: { day: string; open: number; closed: number }[];
  categories: { name: string; value: number }[];
  slaTrend: { week: string; value: number }[];
}) {
  return (
    <>
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="card lg:col-span-2 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Ticket Trend</h3>
            <span className="text-xs text-slate-500">7 hari terakhir</span>
          </div>
          <div className="mt-3 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 12,
                    fontSize: 12
                  }}
                />
                <Bar dataKey="open" fill="#2563eb" radius={[6, 6, 0, 0]} name="Open" />
                <Bar
                  dataKey="closed"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  name="Closed"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Kategori Issue</h3>
            <Activity className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-3 h-72">
            {categories.length === 0 ? (
              <p className="grid h-full place-items-center text-sm text-slate-500">
                Belum ada data
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categories}
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categories.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend
                    wrapperStyle={{ fontSize: 12 }}
                    iconType="circle"
                    verticalAlign="bottom"
                    height={36}
                  />
                  <Tooltip
                    contentStyle={{
                      border: "1px solid #e2e8f0",
                      borderRadius: 12,
                      fontSize: 12
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      <section className="card p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">SLA Compliance</h3>
          <span className="text-xs text-slate-500">4 minggu terakhir</span>
        </div>
        <div className="mt-3 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={slaTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
              <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  fontSize: 12
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#6366f1"
                strokeWidth={3}
                dot={{ r: 4, fill: "#6366f1" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}
