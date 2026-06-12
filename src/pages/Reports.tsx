import { useState } from "react";
import Sidebar from "../components/Sidebar";
import { jsPDF } from "jspdf";
import { useSystemStore } from "../store/systemStore";

function StatCard({
  label,
  value,
  unit,
  threshold,
}: {
  label: string;
  value: number;
  unit: string;
  threshold: number;
}) {
  const pct     = Math.min((value / threshold) * 100, 100);
  const color   =
    pct > 90 ? "#dc2626" :
    pct > 70 ? "#f97316" :
    "#22c55e";
  const bgColor = pct > 90 ? "#fff5f5" : pct > 70 ? "#fff7ed" : "#f0fdf4";

  return (
    <div
      style={{
        backgroundColor: bgColor,
        border: `1px solid ${color}30`,
        borderLeft: `4px solid ${color}`,
        borderRadius: "12px",
        padding: "18px 20px",
        flex: 1,
      }}
    >
      <p style={{ margin: 0, fontSize: "12px", color: "#888" }}>{label}</p>
      <p style={{ margin: "6px 0 10px", fontSize: "26px", fontWeight: 700, color: "#1a1a2e" }}>
        {value}
        <span style={{ fontSize: "14px", fontWeight: 400, color: "#888", marginLeft: "4px" }}>{unit}</span>
      </p>
      <div style={{ height: "6px", borderRadius: "3px", backgroundColor: "#e5e7eb", overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            backgroundColor: color,
            borderRadius: "3px",
            transition: "width 0.5s ease",
          }}
        />
      </div>
      <p style={{ margin: "6px 0 0", fontSize: "11px", color }}>
        {pct.toFixed(0)}% del umbral máximo
      </p>
    </div>
  );
}

export default function Reports() {
  const { cpu, ram, disk, network } = useSystemStore();
  const [generating, setGenerating] = useState(false);
  const [lastGenerated, setLastGenerated] = useState<string | null>(null);

  const getStatus = (value: number, threshold: number) => {
    const pct = (value / threshold) * 100;
    if (pct > 90) return "CRÍTICO";
    if (pct > 70) return "ADVERTENCIA";
    return "NORMAL";
  };

  const generarPDF = () => {
    setGenerating(true);

    setTimeout(() => {
      const doc  = new jsPDF();
      const now  = new Date();
      const date = now.toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
      const time = now.toLocaleTimeString("es-MX");

      // ── Encabezado ────────────────────────────────────────
      doc.setFillColor(99, 102, 241);
      doc.rect(0, 0, 210, 38, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont("helvetica", "bold");
      doc.text("System Manager Pro", 20, 18);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("Reporte de estado del sistema", 20, 28);
      doc.text(`Generado: ${date} — ${time}`, 20, 35);

      // ── Sección: resumen ──────────────────────────────────
      doc.setTextColor(30, 30, 50);
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.text("Resumen de métricas", 20, 55);

      doc.setDrawColor(230, 230, 240);
      doc.line(20, 58, 190, 58);

      const metrics = [
        { label: "CPU",   value: cpu,     unit: "%",    threshold: 80  },
        { label: "RAM",   value: ram,     unit: "%",    threshold: 85  },
        { label: "Disco", value: disk,    unit: "%",    threshold: 90  },
        { label: "Red",   value: network, unit: "MB/s", threshold: 50  },
      ];

      let y = 70;
      metrics.forEach((m) => {
        const status = getStatus(m.value, m.threshold);
        const statusColor: [number, number, number] =
          status === "CRÍTICO"     ? [220, 38,  38]  :
          status === "ADVERTENCIA" ? [249, 115, 22]  :
                                     [34,  197, 94];

        // Fila de métrica
        doc.setFillColor(248, 249, 252);
        doc.roundedRect(20, y - 6, 170, 18, 3, 3, "F");

        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 30, 50);
        doc.text(m.label, 28, y + 5);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(80, 80, 100);
        doc.text(`${m.value} ${m.unit}`, 80, y + 5);

        // Badge de estado
        doc.setFillColor(...statusColor);
        doc.roundedRect(130, y - 2, 30, 10, 2, 2, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont("helvetica", "bold");
        doc.text(status, 132, y + 5);

        // Barra de progreso
        const pct = Math.min((m.value / m.threshold) * 100, 100);
        doc.setFillColor(230, 230, 240);
        doc.roundedRect(165, y, 20, 4, 1, 1, "F");
        doc.setFillColor(...statusColor);
        doc.roundedRect(165, y, (20 * pct) / 100, 4, 1, 1, "F");

        y += 24;
      });

      // ── Sección: diagnóstico ──────────────────────────────
      y += 6;
      doc.setTextColor(30, 30, 50);
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.text("Diagnóstico", 20, y);
      doc.setDrawColor(230, 230, 240);
      doc.line(20, y + 3, 190, y + 3);
      y += 14;

      const criticos    = metrics.filter((m) => getStatus(m.value, m.threshold) === "CRÍTICO");
      const advertencias = metrics.filter((m) => getStatus(m.value, m.threshold) === "ADVERTENCIA");

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");

      if (criticos.length === 0 && advertencias.length === 0) {
        doc.setFillColor(240, 253, 244);
        doc.roundedRect(20, y - 4, 170, 16, 3, 3, "F");
        doc.setTextColor(34, 197, 94);
        doc.setFont("helvetica", "bold");
        doc.text("✓  Sistema operando con normalidad. Todas las métricas dentro del rango.", 28, y + 5);
        y += 22;
      } else {
        criticos.forEach((m) => {
          doc.setFillColor(255, 245, 245);
          doc.roundedRect(20, y - 4, 170, 16, 3, 3, "F");
          doc.setTextColor(220, 38, 38);
          doc.setFont("helvetica", "bold");
          doc.text(`✗  ${m.label} en estado crítico (${m.value} ${m.unit}). Requiere atención inmediata.`, 28, y + 5);
          y += 22;
        });
        advertencias.forEach((m) => {
          doc.setFillColor(255, 247, 237);
          doc.roundedRect(20, y - 4, 170, 16, 3, 3, "F");
          doc.setTextColor(249, 115, 22);
          doc.setFont("helvetica", "bold");
          doc.text(`⚠  ${m.label} con uso elevado (${m.value} ${m.unit}). Monitorear.`, 28, y + 5);
          y += 22;
        });
      }

      // ── Pie de página ─────────────────────────────────────
      doc.setFillColor(248, 249, 252);
      doc.rect(0, 272, 210, 25, "F");
      doc.setFontSize(9);
      doc.setTextColor(160, 160, 180);
      doc.setFont("helvetica", "normal");
      doc.text("System Manager Pro  •  Reporte generado automáticamente", 20, 283);
      doc.text(`Página 1 de 1  •  ${now.toISOString()}`, 20, 290);

      doc.save(`reporte-sistema-${now.toISOString().slice(0, 10)}.pdf`);

      setLastGenerated(now.toLocaleString("es-MX"));
      setGenerating(false);
    }, 600);
  };

  const metrics = [
    { label: "CPU",   value: cpu,     unit: "%",    threshold: 80 },
    { label: "RAM",   value: ram,     unit: "%",    threshold: 85 },
    { label: "Disco", value: disk,    unit: "%",    threshold: 90 },
    { label: "Red",   value: network, unit: "MB/s", threshold: 50 },
  ];

  const hasCritical    = metrics.some((m) => getStatus(m.value, m.threshold) === "CRÍTICO");
  const hasWarning     = metrics.some((m) => getStatus(m.value, m.threshold) === "ADVERTENCIA");
  const overallStatus  = hasCritical ? "CRÍTICO" : hasWarning ? "ADVERTENCIA" : "NORMAL";
  const overallColor   = hasCritical ? "#dc2626" : hasWarning ? "#f97316" : "#22c55e";
  const overallIcon    = hasCritical ? "🔴" : hasWarning ? "⚠️" : "✅";

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />

      <div style={{ flex: 1, padding: "30px", backgroundColor: "#f4f6f9" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "28px" }}>Reportes</h1>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#aaa" }}>
              Vista previa del reporte antes de exportar
            </p>
          </div>

          <button
            onClick={generarPDF}
            disabled={generating}
            style={{
              padding: "12px 24px",
              backgroundColor: generating ? "#a5b4fc" : "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "10px",
              cursor: generating ? "not-allowed" : "pointer",
              fontWeight: 700,
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              transition: "background 0.2s",
            }}
          >
            {generating ? "⏳ Generando..." : "⬇ Exportar PDF"}
          </button>
        </div>

        {/* Tarjeta de vista previa */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "16px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
            overflow: "hidden",
            marginBottom: "20px",
          }}
        >
          {/* Encabezado del reporte */}
          <div
            style={{
              background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              padding: "24px 28px",
              color: "white",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "20px" }}>System Manager Pro</h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", opacity: 0.8 }}>
              Reporte de estado del sistema •{" "}
              {new Date().toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>

          <div style={{ padding: "24px 28px" }}>

            {/* Estado general */}
            <div
              style={{
                backgroundColor: overallColor + "12",
                border: `1px solid ${overallColor}30`,
                borderLeft: `4px solid ${overallColor}`,
                borderRadius: "10px",
                padding: "14px 18px",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "24px",
              }}
            >
              <span style={{ fontSize: "22px" }}>{overallIcon}</span>
              <div>
                <p style={{ margin: 0, fontSize: "11px", color: "#888" }}>Estado general del sistema</p>
                <p style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: overallColor }}>{overallStatus}</p>
              </div>
            </div>

            {/* Métricas */}
            <p style={{ margin: "0 0 14px", fontSize: "12px", fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: "1px" }}>
              Métricas actuales
            </p>
            <div style={{ display: "flex", gap: "14px", marginBottom: "28px" }}>
              {metrics.map((m) => (
                <StatCard key={m.label} label={m.label} value={m.value} unit={m.unit} threshold={m.threshold} />
              ))}
            </div>

            {/* Diagnóstico */}
            <p style={{ margin: "0 0 12px", fontSize: "12px", fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: "1px" }}>
              Diagnóstico
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {metrics
                .filter((m) => getStatus(m.value, m.threshold) !== "NORMAL")
                .map((m) => {
                  const s = getStatus(m.value, m.threshold);
                  const c = s === "CRÍTICO" ? "#dc2626" : "#f97316";
                  return (
                    <div key={m.label} style={{ backgroundColor: c + "10", border: `1px solid ${c}25`, borderRadius: "8px", padding: "10px 16px" }}>
                      <p style={{ margin: 0, fontSize: "13px", color: c, fontWeight: 600 }}>
                        {s === "CRÍTICO" ? "✗" : "⚠"} {m.label} — {m.value} {m.unit}
                      </p>
                      <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#888" }}>
                        {s === "CRÍTICO" ? "Requiere atención inmediata." : "Uso elevado, monitorear."}
                      </p>
                    </div>
                  );
                })}
              {!hasCritical && !hasWarning && (
                <div style={{ backgroundColor: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px", padding: "10px 16px" }}>
                  <p style={{ margin: 0, fontSize: "13px", color: "#22c55e", fontWeight: 600 }}>
                    ✓ Sistema operando con normalidad
                  </p>
                  <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#888" }}>
                    Todas las métricas dentro del rango aceptable.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Última exportación */}
        {lastGenerated && (
          <p style={{ fontSize: "12px", color: "#aaa", textAlign: "right" }}>
            Último PDF exportado: {lastGenerated}
          </p>
        )}

      </div>
    </div>
  );
}