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

function NetworkChart({ history = [] }) {

  const chartData = history.slice(-60).map((item) => ({
    time: item.timestamp.slice(-8),
    Upload: item.upload_kib_s,
    Download: item.download_kib_s
  }));

  if (chartData.length === 0) {
    return <p>Waiting for network data...</p>;
  }

  return (
    <div style={{ width: "100%", height: 300 }}>

      <ResponsiveContainer width="100%" height="100%">

        <AreaChart data={chartData}>

          <defs>

            <linearGradient id="uploadGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
            </linearGradient>

            <linearGradient id="downloadGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
            </linearGradient>

          </defs>

          <CartesianGrid
            stroke="#223047"
            strokeDasharray="3 5"
            vertical={false}
          />

          <XAxis
            dataKey="time"
            stroke="#94a3b8"
            tick={{ fontSize: 10 }}
            minTickGap={35}
          />

          <YAxis
            domain={[0, "auto"]}
            stroke="#94a3b8"
            tick={{ fontSize: 11 }}
            width={75}
            tickFormatter={(value) => `${value}`}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#0d1524",
              border: "1px solid #334155",
              borderRadius: "10px"
            }}
            formatter={(value) => `${value} KiB/s`}
          />

          <Legend />

          <Area
            type="linear"
            dataKey="Upload"
            stroke="#a78bfa"
            strokeWidth={2}
            fill="url(#uploadGradient)"
            animationDuration={700}
          />

          <Area
            type="linear"
            dataKey="Download"
            stroke="#38bdf8"
            strokeWidth={2}
            fill="url(#downloadGradient)"
            animationDuration={700}
          />

        </AreaChart>

      </ResponsiveContainer>

    </div>
  );
}

export default NetworkChart;