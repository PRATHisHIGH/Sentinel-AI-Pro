import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

function ResourceChart({ history = [] }) {

  const chartData = history.slice(-60).map((item) => ({
    time: item.timestamp.slice(-8),
    CPU: item.cpu_percent,
    RAM: item.ram_percent,
    Disk: item.disk_percent
  }));

  if (chartData.length === 0) {
    return <p>Waiting for monitoring data...</p>;
  }

  return (
    <div style={{ width: "100%", height: 300 }}>

      <ResponsiveContainer width="100%" height="100%">

        <AreaChart data={chartData}>

          <defs>

            <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
            </linearGradient>

            <linearGradient id="ramGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
            </linearGradient>

            <linearGradient id="diskGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
            </linearGradient>

          </defs>

          <CartesianGrid
            stroke="#223047"
            strokeDasharray="3 5"
            vertical={false}
          />

          <XAxis
            dataKey="time"
            stroke="#64748b"
            tick={{ fontSize: 10 }}
            minTickGap={35}
            tickLine={false}
          />

          <YAxis
            domain={[0, 100]}
            stroke="#64748b"
            tick={{ fontSize: 11 }}
            tickFormatter={(value) => `${value}%`}
            width={45}
            tickLine={false}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#0d1524",
              border: "1px solid #334155",
              borderRadius: "10px",
              color: "#f1f5f9"
            }}
            formatter={(value) => `${value}%`}
          />

          <Legend />

          <Area
            type="monotone"
            dataKey="CPU"
            stroke="#38bdf8"
            strokeWidth={2}
            fill="url(#cpuGradient)"
            animationDuration={700}
          />

          <Area
            type="monotone"
            dataKey="RAM"
            stroke="#a78bfa"
            strokeWidth={2}
            fill="url(#ramGradient)"
            animationDuration={700}
          />

          <Area
            type="monotone"
            dataKey="Disk"
            stroke="#34d399"
            strokeWidth={2}
            fill="url(#diskGradient)"
            animationDuration={700}
          />

        </AreaChart>

      </ResponsiveContainer>

    </div>
  );
}

export default ResourceChart;