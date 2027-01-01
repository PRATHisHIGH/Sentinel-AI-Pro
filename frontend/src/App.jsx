import { useState } from "react";

import {
  ShieldCheck,
  LayoutDashboard,
  Cpu,
  MemoryStick,
  HardDrive,
  Wifi,
  BrainCircuit,
  Activity,
  Settings,
  Wrench
} from "lucide-react";

import useLiveData from "./useLiveData";
import HealthGauge from "./HealthGauge";
import ResourceChart from "./ResourceChart";
import ExplanationChart from "./ExplanationChart";

import Monitoring from "./pages/Monitoring";
import Diagnostics from "./pages/Diagnostics";
import ProcessManager from "./pages/ProcessManager";
import ComingSoon from "./pages/ComingSoon";

import "./App.css";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "monitoring", label: "System Monitoring", icon: Activity },
  { id: "diagnostics", label: "AI Diagnostics", icon: BrainCircuit },
  { id: "processes", label: "Process Manager", icon: Cpu },
  { id: "storage", label: "Storage Manager", icon: HardDrive },
  { id: "recovery", label: "Recovery Centre", icon: Wrench },
  { id: "settings", label: "Settings", icon: Settings }
];

const pageDetails = {
  overview: {
    title: "Command Centre",
    description: "Real-time infrastructure monitoring"
  },
  monitoring: {
    title: "System Monitoring",
    description: "Live resource and network analysis"
  },
  diagnostics: {
    title: "AI Diagnostics",
    description: "Explainable AI and predictive intelligence"
  },
  processes: {
    title: "Process Manager",
    description: "Real-time application resource analysis"
  },
  storage: {
    title: "Storage Manager",
    description: "Intelligent storage analysis and optimisation"
  },
  recovery: {
    title: "Recovery Centre",
    description: "Intelligent system recovery"
  },
  settings: {
    title: "Settings",
    description: "Configure Sentinel AI Pro"
  }
};

const severityColors = {
  Normal: "#34d399",
  Information: "#38bdf8",
  Warning: "#fbbf24",
  High: "#fb923c",
  Critical: "#f87171"
};

const healthColors = {
  Healthy: "#34d399",
  Moderate: "#fbbf24",
  Warning: "#fb923c",
  Critical: "#f87171"
};

function Overview({ data, connected }) {

  const metrics = data?.metrics;
  const diagnostics = data?.diagnostics;
  const forecast = data?.forecast;

  const healthColor =
    healthColors[diagnostics?.health_status] ?? "#94a3b8";

  const severityColor =
    severityColors[diagnostics?.severity] ?? "#94a3b8";

  return (
    <>

      <section className="health-panel">

        <ShieldCheck
          size={48}
          style={{ color: healthColor }}
        />

        <div style={{ flex: 1 }}>

          <p>SYSTEM HEALTH</p>

          <h1 style={{ color: healthColor }}>
            {diagnostics?.health_score ?? "--"} / 100
          </h1>

          <span style={{ color: healthColor }}>
            {diagnostics?.health_status ??
              "Awaiting system measurements"}
          </span>

          <p style={{ marginTop: "10px" }}>
            Last updated: {metrics?.timestamp ?? "--"}
            {!connected && " (Offline)"}
          </p>

        </div>

        <HealthGauge score={diagnostics?.health_score} />

      </section>

      <section className="metrics-grid">

        <div className="metric-card">
          <Cpu size={28} />
          <p>CPU Utilisation</p>
          <h2>{metrics?.cpu_percent ?? "--"}%</h2>
        </div>

        <div className="metric-card">
          <MemoryStick size={28} />
          <p>RAM Utilisation</p>
          <h2>{metrics?.ram_percent ?? "--"}%</h2>
        </div>

        <div className="metric-card">
          <HardDrive size={28} />
          <p>Disk Occupancy</p>
          <h2>{metrics?.disk_percent ?? "--"}%</h2>
        </div>

        <div className="metric-card">
          <Wifi size={28} />
          <p>Network Download</p>
          <h2>{metrics?.download_kib_s ?? "--"} KiB/s</h2>
          <p>Upload: {metrics?.upload_kib_s ?? "--"} KiB/s</p>
        </div>

      </section>

      <section className="details-grid">

        <div
          className="panel"
          style={{
            gridColumn: "1 / -1",
            minWidth: 0
          }}
        >

          <Activity />

          <h2>Live Resource Activity</h2>

          <p>
            Latest 60 observations |
            Update interval: approximately 5 seconds
          </p>

          {!connected && (
            <p style={{ color: "#f87171" }}>
              Connection lost. Showing last received data.
            </p>
          )}

          <ResourceChart history={data?.history ?? []} />

          <p>
            Observations in memory: {data?.history?.length ?? 0}
          </p>

        </div>

        <div className="panel" style={{ minWidth: 0 }}>

          <BrainCircuit />

          <h2>AI Diagnostics</h2>

          <p>Model: One-Class SVM</p>

          <p>
            Anomaly:{" "}
            <strong style={{
              color: diagnostics?.anomaly == null
                ? "#94a3b8"
                : diagnostics.anomaly
                  ? "#fbbf24"
                  : "#34d399"
            }}>
              {diagnostics?.anomaly == null
                ? "Waiting"
                : diagnostics.anomaly
                  ? "Detected"
                  : "Not Detected"}
            </strong>
          </p>

          <p>
            Classification:{" "}
            <strong style={{ color: severityColor }}>
              {diagnostics?.classification ?? "--"}
            </strong>
          </p>

          <p>
            Severity:{" "}
            <strong style={{ color: severityColor }}>
              {diagnostics?.severity ?? "--"}
            </strong>
          </p>

          <p>
            Decision Score: {diagnostics?.decision_score ?? "--"}
          </p>

          <p>
            Resource Alerts: {diagnostics?.alerts?.length ?? "--"}
          </p>

          <hr style={{
            border: 0,
            borderTop: "1px solid #223047",
            margin: "24px 0"
          }} />

          <h3>Explainable AI</h3>

          <p>Top positive feature contributions</p>

          <ExplanationChart
            explanations={diagnostics?.explanations ?? []}
          />

          <p style={{ fontSize: "12px" }}>
            Feature contributions explain changes in the
            model's decision score, not confirmed causes
            of system problems.
          </p>

        </div>

        <div className="panel">

          <Activity />

          <h2>Predictive Intelligence</h2>

          <p>Current RAM Utilisation</p>

          <h1 style={{
            color: "#f1f5f9",
            fontSize: "38px",
            margin: "10px 0"
          }}>
            {forecast?.current_ram ?? "--"}%
          </h1>

          <p>Predicted RAM Utilisation</p>

          <h1 style={{
            color: "#38bdf8",
            fontSize: "38px",
            margin: "10px 0"
          }}>
            {forecast?.predicted_ram ?? "--"}%
          </h1>

          <p>
            Expected Change:{" "}
            {forecast?.expected_change ?? "--"} percentage points
          </p>

          <p>
            Forecast Horizon:{" "}
            {forecast?.forecast_horizon_seconds ?? "--"} seconds
          </p>

          <p>
            Selected Model:{" "}
            <strong style={{ color: "#34d399" }}>
              {forecast?.selected_model ?? "--"}
            </strong>
          </p>

          <hr style={{
            border: 0,
            borderTop: "1px solid #223047",
            margin: "24px 0"
          }} />

          <h3>Model Comparison</h3>

          <p>
            Persistence:{" "}
            <strong style={{ color: "#34d399" }}>
              {forecast?.persistence_prediction ?? "--"}%
            </strong>
          </p>

          <p>
            Moving Average:{" "}
            <strong style={{ color: "#a78bfa" }}>
              {forecast?.moving_average_prediction ?? "--"}%
            </strong>
          </p>

          <p>
            LSTM:{" "}
            <strong style={{ color: "#38bdf8" }}>
              {forecast?.lstm_prediction ?? "--"}%
            </strong>
          </p>

          <p style={{ fontSize: "12px" }}>
            The selected model is based on previous validation
            performance. Forecasts are experimental estimates.
          </p>

        </div>

        <div
          className="panel"
          style={{ gridColumn: "1 / -1" }}
        >

          <ShieldCheck />

          <h2>Intelligent Recommendations</h2>

          {!diagnostics?.recommendations ? (

            <p>Waiting for diagnostic report...</p>

          ) : diagnostics.recommendations.length === 0 ? (

            <p style={{ color: "#34d399" }}>
              No active alerts. Continue monitoring.
            </p>

          ) : (

            diagnostics.recommendations.map((item, index) => (

              <div key={index} style={{
                background: "#0d1524",
                border: "1px solid #223047",
                borderRadius: "12px",
                padding: "18px",
                marginTop: "15px"
              }}>

                <h3 style={{
                  color: severityColors[item.severity] ?? "#94a3b8"
                }}>
                  {item.resource} — {item.severity}
                </h3>

                {item.actions.map((action, i) => (
                  <p key={i} style={{ color: "#cbd5e1" }}>
                    • {action}
                  </p>
                ))}

              </div>

            ))

          )}

        </div>

      </section>

    </>
  );
}

function App() {

  const { data, connected } = useLiveData();

  const [activePage, setActivePage] = useState("overview");

  function navigate(page) {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderPage() {

    switch (activePage) {

      case "monitoring":
        return (
          <Monitoring data={data} connected={connected} />
        );

      case "diagnostics":
        return (
          <Diagnostics data={data} connected={connected} />
        );

      case "processes":
        return <ProcessManager />;

      case "storage":
        return (
          <ComingSoon
            title="Storage Manager"
            description="Analyse large videos, photos, screenshots, voice recordings, duplicate files and unused downloads."
            phase={8}
          />
        );

      case "recovery":
        return (
          <ComingSoon
            title="Recovery Centre"
            description="Review intelligent recovery recommendations and perform user-approved corrective actions."
            phase={8}
          />
        );

      case "settings":
        return (
          <ComingSoon
            title="Settings"
            description="Configure monitoring preferences, adaptive learning, notifications and startup behaviour."
            phase={9}
          />
        );

      default:
        return (
          <Overview data={data} connected={connected} />
        );
    }
  }

  return (
    <div className="app">

      <aside className="sidebar">

        <div className="brand">
          <ShieldCheck size={36} />
          <div>
            <h2>SENTINEL</h2>
            <span>AI PRO</span>
          </div>
        </div>

        <nav>

          {navigation.map((item) => {

            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${
                  activePage === item.id ? "active" : ""
                }`}
                onClick={() => navigate(item.id)}
                aria-current={
                  activePage === item.id ? "page" : undefined
                }
                style={{
                  width: "100%",
                  background: activePage === item.id
                    ? "#102c40"
                    : "transparent",
                  border: activePage === item.id
                    ? "1px solid #164e63"
                    : "1px solid transparent",
                  textAlign: "left",
                  cursor: "pointer"
                }}
              >
                <Icon />
                {item.label}
              </button>
            );

          })}

        </nav>

        <div className="sidebar-footer">
          Sentinel AI Pro v1.0
        </div>

      </aside>

      <main className="dashboard">

        <header className="header">

          <div>
            <p className="eyebrow">SYSTEM INTELLIGENCE</p>

            <h1>{pageDetails[activePage].title}</h1>

            <p>{pageDetails[activePage].description}</p>
          </div>

          <div
            className="connection"
            style={{
              color: connected ? "#34d399" : "#f87171"
            }}
          >
            {connected
              ? "● LIVE CONNECTION"
              : "● RECONNECTING"}
          </div>

        </header>

        {renderPage()}

      </main>

    </div>
  );
}

export default App;