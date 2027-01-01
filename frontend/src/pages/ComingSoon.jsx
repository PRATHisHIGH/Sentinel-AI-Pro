import { Construction } from "lucide-react";

function ComingSoon({ title, description, phase }) {
  return (
    <section
      className="panel"
      style={{
        minHeight: "400px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center"
      }}
    >
      <Construction size={65} />

      <h1 style={{ fontSize: "30px" }}>
        {title}
      </h1>

      <p style={{
        maxWidth: "500px",
        color: "#94a3b8"
      }}>
        {description}
      </p>

      <div style={{
        background: "#102c40",
        color: "#38bdf8",
        border: "1px solid #164e63",
        borderRadius: "30px",
        padding: "12px 24px",
        marginTop: "20px"
      }}>
        Planned for Phase {phase}
      </div>
    </section>
  );
}

export default ComingSoon;