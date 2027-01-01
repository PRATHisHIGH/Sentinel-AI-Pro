import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

function ExplanationChart({ explanations = [] }) {

  const chartData = explanations
    .filter((item) => item.contribution > 0)
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 5)
    .map((item) => ({
      feature: item.feature.replaceAll("_", " "),
      contribution: item.contribution
    }));

  const colors = [
    "#38bdf8",
    "#818cf8",
    "#a78bfa",
    "#34d399",
    "#fbbf24"
  ];

  if (chartData.length === 0) {
    return <p>No positive feature contributions available.</p>;
  }

  return (
    <div style={{ width: "100%", height: 250 }}>

      <ResponsiveContainer width="100%" height="100%">

        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ left: 10, right: 20 }}
        >

          <CartesianGrid
            stroke="#223047"
            strokeDasharray="3 5"
            horizontal={false}
          />

          <XAxis
            type="number"
            stroke="#94a3b8"
            tick={{ fontSize: 10 }}
          />

          <YAxis
            type="category"
            dataKey="feature"
            width={130}
            stroke="#94a3b8"
            tick={{ fontSize: 11 }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#0d1524",
              border: "1px solid #334155",
              borderRadius: "10px"
            }}
            formatter={(value) => [
              Number(value).toFixed(6),
              "Score contribution"
            ]}
          />

          <Bar
            dataKey="contribution"
            radius={[0, 6, 6, 0]}
            animationDuration={700}
          >

            {chartData.map((item, index) => (
              <Cell
                key={item.feature}
                fill={colors[index % colors.length]}
              />
            ))}

          </Bar>

        </BarChart>

      </ResponsiveContainer>

    </div>
  );
}

export default ExplanationChart;