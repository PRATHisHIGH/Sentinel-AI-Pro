import { motion } from "motion/react";

function HealthGauge({ score }) {
  const available = Number.isFinite(score);

  const value = available
    ? Math.max(0, Math.min(100, score))
    : 0;

  const radius = 70;
  const circumference = 2 * Math.PI * radius;

  const color = !available
    ? "#64748b"
    : value >= 80
      ? "#34d399"
      : value >= 60
        ? "#fbbf24"
        : value >= 40
          ? "#fb923c"
          : "#f87171";

  return (
    <svg
      width="180"
      height="180"
      viewBox="0 0 180 180"
      role="img"
      aria-label={
        available
          ? `System health ${value} out of 100`
          : "Health data unavailable"
      }
    >
      <circle
        cx="90"
        cy="90"
        r={radius}
        fill="none"
        stroke="#263449"
        strokeWidth="12"
      />

      <motion.circle
        cx="90"
        cy="90"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{
          strokeDashoffset:
            circumference * (1 - value / 100)
        }}
        transition={{ duration: 0.8 }}
        transform="rotate(-90 90 90)"
      />

      <text
        x="90"
        y="87"
        textAnchor="middle"
        fill={color}
        fontSize="32"
        fontWeight="bold"
      >
        {available ? value.toFixed(1) : "--"}
      </text>

      <text
        x="90"
        y="110"
        textAnchor="middle"
        fill="#94a3b8"
        fontSize="11"
      >
        HEALTH SCORE
      </text>
    </svg>
  );
}

export default HealthGauge;