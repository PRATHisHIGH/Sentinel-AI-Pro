import {
  BrainCircuit,
  Activity,
  ShieldCheck,
  TriangleAlert
} from "lucide-react";

import ExplanationChart from "../ExplanationChart";

function Diagnostics({ data, connected }) {

  const diagnostics = data?.diagnostics;
  const forecast = data?.forecast;

  const severityColors = {
    Normal: "#34d399",
    Information: "#38bdf8",
    Warning: "#fbbf24",
    High: "#fb923c",
    Critical: "#f87171"
  };

  const severityColor =
    severityColors[diagnostics?.severity] ?? "#94a3b8";

  return (
    <>

      {!connected && (
        <p style={{ color: "#f87171" }}>
          Disconnected. Showing last received analysis.
        </p>
      )}

      <section className="metrics-grid">

        <div className="metric-card">
          <BrainCircuit size={28} />
          <p>ML Anomaly</p>
          <h2 style={{ fontSize: "23px" }}>
            {diagnostics?.anomaly == null
              ? "Waiting"
              : diagnostics.anomaly
                ? "Detected"
                : "Not Detected"}
          </h2>
        </div>

        <div className="metric-card">
          <TriangleAlert size={28} />
          <p>Incident Severity</p>
          <h2 style={{ color: severityColor }}>
            {diagnostics?.severity ?? "--"}
          </h2>
        </div>

        <div className="metric-card">
          <Activity size={28} />
          <p>SVM Decision Score</p>
          <h2>{diagnostics?.decision_score ?? "--"}</h2>
        </div>

        <div className="metric-card">
          <ShieldCheck size={28} />
          <p>Resource Alerts</p>
          <h2>{diagnostics?.alerts?.length ?? "--"}</h2>
        </div>

      </section>

      <section
        className="panel"
        style={{ marginBottom: "25px" }}
      >

        <BrainCircuit size={28} />

        <h2>Intelligent Anomaly Analysis</h2>

        <p>Active Model: One-Class SVM</p>

        <h2 style={{ color: severityColor }}>
          {diagnostics?.classification ?? "Awaiting Analysis"}
        </h2>

        <p>
          Unusual behaviour does not necessarily indicate
          a harmful system condition.
        </p>

        <h3>Explainable AI — Feature Contributions</h3>

        <ExplanationChart
          explanations={diagnostics?.explanations ?? []}
        />

        <p>
          Positive contributions indicate how replacing
          individual features with their historical means
          increases the model's decision score.
        </p>

      </section>

      <section
        className="panel"
        style={{ marginBottom: "25px" }}
      >

        <Activity size={28} />

        <h2>Predictive Intelligence</h2>

        <div className="details-grid">

          <div>
            <p>Current RAM</p>

            <h1 style={{ fontSize: "40px" }}>
              {forecast?.current_ram ?? "--"}%
            </h1>
          </div>

          <div>
            <p>Predicted RAM</p>

            <h1 style={{
              fontSize: "40px",
              color: "#38bdf8"
            }}>
              {forecast?.predicted_ram ?? "--"}%
            </h1>
          </div>

        </div>

        <p>
          Forecast Horizon: {
            forecast?.forecast_horizon_seconds ?? "--"
          } seconds
        </p>

        <p>
          Expected Change: {
            forecast?.expected_change ?? "--"
          } percentage points
        </p>

        <p>
          Selected Model:{" "}
          <strong style={{ color: "#34d399" }}>
            {forecast?.selected_model ?? "--"}
          </strong>
        </p>

        <h3>Forecasting Model Comparison</h3>

        {[
          {
            name: "Persistence",
            value: forecast?.persistence_prediction,
            color: "#34d399"
          },
          {
            name: "Moving Average",
            value: forecast?.moving_average_prediction,
            color: "#a78bfa"
          },
          {
            name: "LSTM",
            value: forecast?.lstm_prediction,
            color: "#38bdf8"
          }
        ].map((model) => (

          <div key={model.name} style={{ marginBottom: "20px" }}>

            <div style={{
              display: "flex",
              justifyContent: "space-between"
            }}>

              <span>{model.name}</span>

              <strong style={{ color: model.color }}>
                {model.value ?? "--"}%
              </strong>

            </div>

            <div style={{
              height: "8px",
              background: "#263449",
              borderRadius: "10px",
              marginTop: "10px"
            }}>

              <div style={{
                width: `${Math.max(
                  0, Math.min(100, model.value ?? 0)
                )}%`,
                height: "100%",
                background: model.color,
                borderRadius: "10px",
                transition: "width 0.8s ease"
              }} />

            </div>

          </div>

        ))}

        <p>
          Forecasts are experimental estimates, not
          guaranteed future measurements.
        </p>

      </section>

      <section className="panel">

        <ShieldCheck size={28} />

        <h2>Intelligent Recommendations</h2>

        {!diagnostics?.recommendations ? (

          <p>Waiting for AI analysis...</p>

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
              padding: "20px",
              marginTop: "15px"
            }}>

              <h3 style={{
                color: severityColors[item.severity]
                  ?? "#94a3b8"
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

      </section>

    </>
  );
}

export default Diagnostics;