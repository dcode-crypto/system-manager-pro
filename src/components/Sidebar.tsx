import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div
      style={{
        width: "250px",
        backgroundColor: "#1f2937",
        color: "white",
        padding: "20px",
        minHeight: "100vh",
      }}
    >
      <h2>ROZ Velocity</h2>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: "30px",
          gap: "15px",
        }}
      >
        <Link
          to="/"
          style={{
            color: "white",
            textDecoration: "none",
          }}
        >
          Dashboard
        </Link>

        <Link
          to="/explorer"
          style={{
            color: "white",
            textDecoration: "none",
          }}
        >
          Explorador
          <Link
  to="/processes"
  style={{
    color: "white",
    textDecoration: "none",
  }}
>
  Procesos
</Link>
        </Link><Link
  to="/reports"
  style={{
    color: "white",
    textDecoration: "none",
  }}
>
  Reportes
</Link>
      </div>
    </div>
  );
}