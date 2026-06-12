import { useState } from "react";
import Sidebar from "../components/Sidebar";

const initialProcesses = [
  { pid: 1234, nombre: "chrome.exe",  cpu: 15, ram: 350 },
  { pid: 5678, nombre: "spotify.exe", cpu: 5,  ram: 120 },
  { pid: 9012, nombre: "code.exe",    cpu: 12, ram: 500 },
  { pid: 3456, nombre: "node.exe",    cpu: 8,  ram: 210 },
  { pid: 7890, nombre: "slack.exe",   cpu: 3,  ram: 180 },
];

function CpuBadge({ value }: { value: number }) {
  const color =
    value > 50 ? "#dc2626" :
    value > 20 ? "#f97316" :
    "#22c55e";
  return (
    <span style={{
      backgroundColor: color + "18",
      color,
      fontWeight: 700,
      fontSize: "12px",
      padding: "3px 10px",
      borderRadius: "20px",
    }}>
      {value}%
    </span>
  );
}

export default function Processes() {
  const [processes, setProcesses]   = useState(initialProcesses);
  const [search,    setSearch]      = useState("");
  const [sortBy,    setSortBy]      = useState<"cpu" | "ram" | "pid" | "nombre">("cpu");
  const [sortDir,   setSortDir]     = useState<"asc" | "desc">("desc");
  const [selected,  setSelected]    = useState<number | null>(null);

  const handleSort = (col: typeof sortBy) => {
    if (sortBy === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("desc");
    }
  };

  const handleTerminate = (pid: number) => {
    setProcesses((prev) => prev.filter((p) => p.pid !== pid));
    if (selected === pid) setSelected(null);
  };

  const filtered = processes
    .filter((p) =>
      p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      String(p.pid).includes(search)
    )
    .sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (typeof a[sortBy] === "number") {
        return ((a[sortBy] as number) - (b[sortBy] as number)) * dir;
      }
      return String(a[sortBy]).localeCompare(String(b[sortBy])) * dir;
    });

  const thStyle = (col: typeof sortBy) => ({
    padding: "12px 16px",
    textAlign: "left" as const,
    fontSize: "12px",
    fontWeight: 700,
    color: sortBy === col ? "#6366f1" : "#888",
    borderBottom: "1px solid #f0f0f0",
    cursor: "pointer",
    userSelect: "none" as const,
    whiteSpace: "nowrap" as const,
  });

  const arrow = (col: typeof sortBy) =>
    sortBy === col ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕";

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />

      <div style={{ flex: 1, padding: "30px", backgroundColor: "#f4f6f9" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "28px" }}>Administrador de Procesos</h1>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#aaa" }}>
              {filtered.length} proceso{filtered.length !== 1 ? "s" : ""} activo{filtered.length !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Buscador */}
          <input
            type="text"
            placeholder="Buscar proceso o PID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "10px 16px",
              borderRadius: "10px",
              border: "1px solid #e5e7eb",
              fontSize: "13px",
              width: "220px",
              outline: "none",
              backgroundColor: "white",
            }}
          />
        </div>

        {/* Tabla */}
        <div style={{ backgroundColor: "white", borderRadius: "14px", boxShadow: "0 2px 10px rgba(0,0,0,0.07)", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead style={{ backgroundColor: "#fafafa" }}>
              <tr>
                <th style={thStyle("pid")}     onClick={() => handleSort("pid")}>PID{arrow("pid")}</th>
                <th style={thStyle("nombre")}  onClick={() => handleSort("nombre")}>Proceso{arrow("nombre")}</th>
                <th style={thStyle("cpu")}     onClick={() => handleSort("cpu")}>CPU{arrow("cpu")}</th>
                <th style={thStyle("ram")}     onClick={() => handleSort("ram")}>RAM{arrow("ram")}</th>
                <th style={{ padding: "12px 16px", fontSize: "12px", color: "#888", borderBottom: "1px solid #f0f0f0" }}>
                  Acción
                </th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "40px", color: "#bbb", fontSize: "14px" }}>
                    No se encontraron procesos
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr
                    key={p.pid}
                    onClick={() => setSelected(p.pid === selected ? null : p.pid)}
                    style={{
                      backgroundColor: selected === p.pid ? "#eef2ff" : "white",
                      borderBottom: "1px solid #f9fafb",
                      cursor: "pointer",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      if (selected !== p.pid)
                        (e.currentTarget as HTMLTableRowElement).style.backgroundColor = "#f8faff";
                    }}
                    onMouseLeave={(e) => {
                      if (selected !== p.pid)
                        (e.currentTarget as HTMLTableRowElement).style.backgroundColor = "white";
                    }}
                  >
                    <td style={{ padding: "14px 16px", fontSize: "13px", color: "#888", fontFamily: "monospace" }}>
                      {p.pid}
                    </td>
                    <td style={{ padding: "14px 16px", fontSize: "14px", fontWeight: 600, color: "#1a1a2e" }}>
                      {p.nombre}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <CpuBadge value={p.cpu} />
                    </td>
                    <td style={{ padding: "14px 16px", fontSize: "13px", color: "#555" }}>
                      {p.ram} MB
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleTerminate(p.pid); }}
                        style={{
                          backgroundColor: "#fff0f0",
                          color: "#dc2626",
                          border: "1px solid #fecaca",
                          borderRadius: "8px",
                          padding: "5px 12px",
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Terminar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Detalle del proceso seleccionado */}
        {selected !== null && (() => {
          const p = processes.find((x) => x.pid === selected);
          if (!p) return null;
          return (
            <div style={{
              marginTop: "20px",
              backgroundColor: "white",
              borderRadius: "14px",
              padding: "20px 24px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.07)",
              borderLeft: "5px solid #6366f1",
              display: "flex",
              gap: "40px",
              alignItems: "center",
            }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", color: "#aaa" }}>Proceso seleccionado</p>
                <p style={{ margin: "2px 0 0", fontSize: "18px", fontWeight: 700 }}>{p.nombre}</p>
              </div>
              {[
                { label: "PID",  value: p.pid },
                { label: "CPU",  value: `${p.cpu}%` },
                { label: "RAM",  value: `${p.ram} MB` },
              ].map((item) => (
                <div key={item.label}>
                  <p style={{ margin: 0, fontSize: "11px", color: "#aaa" }}>{item.label}</p>
                  <p style={{ margin: "2px 0 0", fontSize: "18px", fontWeight: 700, color: "#6366f1" }}>{item.value}</p>
                </div>
              ))}
              <button
                onClick={() => handleTerminate(p.pid)}
                style={{
                  marginLeft: "auto",
                  backgroundColor: "#dc2626",
                  color: "white",
                  border: "none",
                  borderRadius: "10px",
                  padding: "10px 20px",
                  fontWeight: 700,
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                Terminar proceso
              </button>
            </div>
          );
        })()}

      </div>
    </div>
  );
}