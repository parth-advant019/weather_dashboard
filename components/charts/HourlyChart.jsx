"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function HourlyChart({ data }) {
  return (
    <div className="w-full h-100 p-4 bg-white rounded-xl shadow-md">
      <h2 className="text-xl font-semibold mb-4">Next 24 Hours</h2>

      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
          <XAxis dataKey="time" stroke="#374151" />
          <YAxis stroke="#374151" />
          <Tooltip />
          <Line type="monotone" dataKey="temp" stroke="#10b981" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
