"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Constants for chart styling and colors.
const INK = "#1a1a1f";
const INK_70 = "rgba(26, 26, 31, 0.7)";
const GRID = "rgba(26, 26, 31, 0.1)";
const PIE_COLORS = ["#ffa43a", "#96e2ff", "#ff5a5a", "#fff0a6"];
const axisTick = { fontSize: 12, fill: INK_70 };
const tooltipStyle = {
  borderRadius: 14,
  border: "1px solid rgba(26, 26, 31, 0.15)",
  boxShadow: "0 10px 24px rgba(26, 26, 31, 0.1)",
  fontSize: 13,
};

// "2026-10-24" -> "10-24"
const shortDate = (d) => (typeof d === "string" ? d.slice(5) : d);

const muted = { color: "var(--color-ink-70)" };

function Stat({ label, value }) {
  return (
    <div className="theme-card rounded-2xl p-5">
      <p className="text-sm" style={muted}>{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="theme-card min-w-0 rounded-3xl p-4 sm:p-6">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Empty({ children }) {
  return <p className="text-sm" style={muted}>{children}</p>;
}

export default function Analytics() {
  const { id } = useParams();

  const [analytics, setAnalytics] = useState(null);
  const [days, setDays] = useState("30");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    async function fetchAnalytics() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/qr/${id}?days=${days}`, {
          credentials: "include",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load analytics.");
        }

        setAnalytics(result.data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [id, days]);

  return (
    <div className="app-shell min-h-screen">
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
        {/* Header */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">QR Analytics</h1>
            <p className="mt-1 text-sm" style={muted}>
              QR ID: {id}
            </p>
          </div>

          <label className="flex w-full items-center justify-between gap-3 text-sm font-medium sm:w-auto sm:justify-start">
            Date range
            <select
              className="input-base w-auto!"
              value={days}
              onChange={(e) => setDays(e.target.value)}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </label>
        </header>

        {loading && (
          <div className="theme-card rounded-3xl p-6 text-sm">
            Loading analytics...
          </div>
        )}

        {error && (
          <div
            className="rounded-3xl border p-6 text-sm font-medium"
            style={{
              borderColor: "rgba(255, 90, 90, 0.4)",
              background: "rgba(255, 90, 90, 0.08)",
            }}
          >
            Error: {error}
          </div>
        )}

        {analytics && !loading && !error && (
          <>
            {/* QR information */}
            <Section title="QR Information">
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt style={muted}>Title</dt>
                  <dd className="font-medium">
                    {analytics.qr?.title || "Untitled QR"}
                  </dd>
                </div>
                <div>
                  <dt style={muted}>Short ID</dt>
                  <dd className="font-medium">
                    {analytics.qr?.shortId || "—"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt style={muted}>URL</dt>
                  <dd className="break-all font-medium">
                    {analytics.qr?.originalUrl || "—"}
                  </dd>
                </div>
                <div>
                  <dt style={muted}>Lifetime scans</dt>
                  <dd className="font-medium">
                    {analytics.qr?.scanCount ?? 0}
                  </dd>
                </div>
              </dl>
            </Section>

            {/* Summary */}
            <div>
              <div className="mb-3 flex items-center gap-3">
                <h2 className="text-lg font-semibold">Summary</h2>
                <span className="theme-pill rounded-full px-3 py-0.5 text-xs font-semibold">
                  Last {analytics.summary?.days ?? days} days
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Stat
                  label="Total scans"
                  value={analytics.summary?.totalScans ?? 0}
                />
                <Stat
                  label="Unique visitors"
                  value={analytics.summary?.uniqueVisitors ?? 0}
                />
                <Stat label="Bots" value={analytics.summary?.bots ?? 0} />
              </div>
            </div>

            {/* Daily scans */}
            <Section title="Daily Scans">
              {analytics.dailyScans?.length ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={analytics.dailyScans}
                      margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="scanFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ffa43a" stopOpacity={0.45} />
                          <stop offset="100%" stopColor="#ffa43a" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke={GRID} vertical={false} />
                      <XAxis
                        dataKey="date"
                        tickFormatter={shortDate}
                        tick={axisTick}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={24}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={axisTick}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Area
                        type="monotone"
                        dataKey="scans"
                        name="Scans"
                        stroke="#ffa43a"
                        strokeWidth={3}
                        fill="url(#scanFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <Empty>No daily scan data available.</Empty>
              )}
            </Section>

            {/* Devices + Countries */}
            <div className="grid gap-6 md:grid-cols-2">
              <Section title="Devices">
                {analytics.devices?.length ? (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.devices}
                          dataKey="scans"
                          nameKey="type"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={2}
                          stroke={INK}
                          strokeWidth={1}
                        >
                          {analytics.devices.map((item, i) => (
                            <Cell
                              key={item.type}
                              fill={PIE_COLORS[i % PIE_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend iconType="circle" />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <Empty>No device data available.</Empty>
                )}
              </Section>

              <Section title="Countries">
                {analytics.countries?.length ? (
                  <div
                    className="w-full"
                    style={{
                      height: Math.min(analytics.countries.length, 8) * 40 + 16,
                    }}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analytics.countries.slice(0, 8)}
                        layout="vertical"
                        margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                      >
                        <XAxis type="number" hide allowDecimals={false} />
                        <YAxis
                          type="category"
                          dataKey="country"
                          width={80}
                          tick={axisTick}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          contentStyle={tooltipStyle}
                          cursor={{ fill: "rgba(255, 240, 166, 0.5)" }}
                        />
                        <Bar
                          dataKey="scans"
                          name="Scans"
                          fill="#96e2ff"
                          stroke={INK}
                          strokeWidth={1}
                          radius={[0, 8, 8, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <Empty>No country data available.</Empty>
                )}
              </Section>
            </div>

            {/* Recent visits */}
            <Section title="Recent Visits">
              {analytics.visits?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[rgba(26,26,31,0.2)]" style={muted}>
                        <th className="py-2 pr-4 font-medium">Date</th>
                        <th className="py-2 pr-4 font-medium">Device</th>
                        <th className="py-2 pr-4 font-medium">Country</th>
                        <th className="py-2 font-medium">IP</th>
                      </tr>
                    </thead>

                    <tbody>
                      {analytics.visits.map((visit) => (
                        <tr
                          key={visit._id}
                          className="border-b border-[rgba(26,26,31,0.08)] last:border-0 hover:bg-[rgba(255,240,166,0.4)]"
                        >
                          <td className="whitespace-nowrap py-2 pr-4">
                            {visit.createdAt
                              ? new Date(visit.createdAt).toLocaleString()
                              : "—"}
                          </td>
                          <td className="py-2 pr-4 capitalize">
                            {visit.device?.type || "Unknown"}
                          </td>
                          <td className="py-2 pr-4">
                            {visit.geo?.country || "Unknown"}
                          </td>
                          <td className="py-2 font-mono text-xs">
                            {visit.ip || "Unknown"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty>No recent visits available.</Empty>
              )}
            </Section>
          </>
        )}
      </main>
    </div>
  );
}