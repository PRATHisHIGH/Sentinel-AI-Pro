import { useEffect, useState } from "react";

import {
  Cpu,
  MemoryStick,
  Search,
  RefreshCw,
  Activity
} from "lucide-react";

function ProcessManager() {

  const [processes, setProcesses] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("ram_mb");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {

    let active = true;
    let busy = false;
    const controller = new AbortController();

    async function loadProcesses() {

      if (busy) return;

      busy = true;

      try {

        const response = await fetch(
          "/api/processes",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to load processes");
        }

        const data = await response.json();

        if (active) {
          setProcesses(data);
          setLastUpdated(new Date().toLocaleTimeString());
          setError("");
        }

      } catch (err) {

        if (active && err.name !== "AbortError") {
          setError("Unable to connect to process monitoring.");
        }

      } finally {

        busy = false;

        if (active) {
          setLoading(false);
        }

      }

    }

    loadProcesses();

    const interval = setInterval(loadProcesses, 5000);

    return () => {
      active = false;
      clearInterval(interval);
      controller.abort();
    };

  }, [refresh]);

  const filteredProcesses = processes
    .filter((process) =>
      process.name.toLowerCase().includes(search.toLowerCase())
      || String(process.pid).includes(search)
    )
    .sort((a, b) => b[sortBy] - a[sortBy]);

  const topCPU = [...processes].sort(
    (a, b) => b.cpu_percent - a.cpu_percent
  )[0];

  const topRAM = [...processes].sort(
    (a, b) => b.ram_mb - a.ram_mb
  )[0];

  const inputStyle = {
    background: "#0d1524",
    border: "1px solid #334155",
    borderRadius: "10px",
    padding: "12px",
    color: "#f1f5f9",
    outline: "none"
  };

  return (
    <>

      <section className="metrics-grid">

        <div className="metric-card">
          <Activity size={28} />
          <p>Accessible Processes</p>
          <h2>{loading ? "--" : processes.length}</h2>
        </div>

        <div className="metric-card">
          <Cpu size={28} />
          <p>Top CPU Process</p>

          <h2 style={{ fontSize: "18px" }}>
            {topCPU?.name ?? "--"}
          </h2>

          <p>{topCPU?.cpu_percent ?? "--"}%</p>
        </div>

        <div className="metric-card">
          <MemoryStick size={28} />
          <p>Top Memory Process</p>

          <h2 style={{ fontSize: "18px" }}>
            {topRAM?.name ?? "--"}
          </h2>

          <p>{topRAM?.ram_mb ?? "--"} MB</p>
        </div>

        <div className="metric-card">
          <RefreshCw size={28} />
          <p>Last Updated</p>

          <h2 style={{ fontSize: "20px" }}>
            {lastUpdated ?? "--"}
          </h2>

          <p>Auto-refresh: 5 seconds</p>
        </div>

      </section>

      <section className="panel">

        <Cpu size={28} />

        <h2>Live Process Manager</h2>

        <p>Monitor running processes and resource consumption.</p>

        {error && (
          <p style={{ color: "#f87171" }}>
            {error} Showing last available data.
          </p>
        )}

        <div style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          margin: "25px 0"
        }}>

          <Search size={20} />

          <input
            type="text"
            placeholder="Search process name or PID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              ...inputStyle,
              flex: 1,
              minWidth: "180px"
            }}
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={inputStyle}
          >
            <option value="ram_mb">Sort by RAM</option>
            <option value="cpu_percent">Sort by CPU</option>
            <option value="pid">Sort by PID</option>
          </select>

          <button
            onClick={() => setRefresh((value) => value + 1)}
            style={{
              ...inputStyle,
              color: "#38bdf8"
            }}
          >
            Refresh
          </button>

        </div>

        {loading ? (

          <p>Collecting running processes...</p>

        ) : (

          <div style={{ overflowX: "auto" }}>

            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
              fontSize: "14px"
            }}>

              <thead>

                <tr style={{
                  background: "#0d1524",
                  color: "#94a3b8"
                }}>

                  {[
                    "PID",
                    "Process Name",
                    "CPU (%)",
                    "RAM (MB)",
                    "Status"
                  ].map((heading) => (

                    <th
                      key={heading}
                      style={{ padding: "16px" }}
                    >
                      {heading}
                    </th>

                  ))}

                </tr>

              </thead>

              <tbody>

                {filteredProcesses.map((process) => (

                  <tr
                    key={process.pid}
                    style={{
                      borderBottom: "1px solid #223047"
                    }}
                  >

                    <td style={{ padding: "14px" }}>
                      {process.pid}
                    </td>

                    <td style={{
                      padding: "14px",
                      fontWeight: "600"
                    }}>
                      {process.name}
                    </td>

                    <td style={{
                      padding: "14px",
                      color: process.cpu_percent >= 20
                        ? "#fb923c"
                        : "#38bdf8"
                    }}>
                      {process.cpu_percent.toFixed(2)}%
                    </td>

                    <td style={{
                      padding: "14px",
                      color: "#a78bfa"
                    }}>
                      {process.ram_mb.toFixed(2)}
                    </td>

                    <td style={{
                      padding: "14px",
                      color: "#94a3b8"
                    }}>
                      {process.status}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

            {filteredProcesses.length === 0 && (
              <p>No matching processes found.</p>
            )}

          </div>

        )}

        <p>
          Showing {filteredProcesses.length} of {processes.length}
          {" "}accessible processes
        </p>

      </section>

    </>
  );
}

export default ProcessManager;