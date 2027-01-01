import {
  Cpu,
  MemoryStick,
  HardDrive,
  Wifi,
  Activity
} from "lucide-react";

import ResourceChart from "../ResourceChart";
import NetworkChart from "../NetworkChart";

function Monitoring({ data, connected }) {

  const metrics = data?.metrics;

  return (
    <>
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

      {!connected && (
        <p style={{ color: "#f87171" }}>
          Disconnected. Showing last received measurements.
        </p>
      )}

      <section
        className="panel"
        style={{ marginBottom: "25px", minWidth: 0 }}
      >

        <Activity size={26} />

        <h2>Real-Time Resource Monitoring</h2>

        <p>CPU, RAM and disk utilisation history</p>

        <ResourceChart history={data?.history ?? []} />

        <p>
          Observations in memory: {data?.history?.length ?? 0}
        </p>

        <p>
          Last updated: {metrics?.timestamp ?? "--"}
        </p>

      </section>

      <section className="panel" style={{ minWidth: 0 }}>

        <Wifi size={26} />

        <h2>Real-Time Network Activity</h2>

        <p>Live upload and download throughput</p>

        <div style={{
          display: "flex",
          gap: "40px",
          flexWrap: "wrap",
          marginBottom: "20px"
        }}>

          <div>
            <p>Download Speed</p>

            <h2 style={{ color: "#38bdf8" }}>
              {metrics?.download_kib_s ?? "--"} KiB/s
            </h2>
          </div>

          <div>
            <p>Upload Speed</p>

            <h2 style={{ color: "#a78bfa" }}>
              {metrics?.upload_kib_s ?? "--"} KiB/s
            </h2>
          </div>

        </div>

        <NetworkChart history={data?.history ?? []} />

        <p>
          Latest 60 observations | Approximately 5-second updates
        </p>

      </section>
    </>
  );
}

export default Monitoring;