import { useEffect, useState, useRef, useCallback } from "react";
import { toast } from "react-toastify";
import Sidebar from "../components/Sidebar";
import { useSystemStore } from "../store/systemStore";

// ── Hook de alarma sonora ──────────────────────────────────────
function useAlarmSound() {
  const audioCtxRef = useRef(null);

  useEffect(() => {
    const unlock = () => {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
    };
    window.addEventListener("click", unlock, { once: true });
    return () => window.removeEventListener("click", unlock);
  }, []);

  const playAlarm = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    [0, 0.3, 0.6].forEach((offset) => {
      const osc      = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.type = "square";
      osc.frequency.setValueAtTime(880, ctx.currentTime + offset);
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime + offset);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.25);

      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime  + offset + 0.25);
    });
  }, []);

  return playAlarm;
}

// ── Barra de progreso ──────────────────────────────────────────
function ProgressBar({ value, max = 100, color }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div style={{ marginTop: "10px" }}>
      <div style={{ height: "8px", borderRadius: "4px", backgroundColor: "#f0f0f0", overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            backgroundColor: color,
            borderRadius: "4px",
            transition: "width 0.6s ease",
          }}
        />
      </div>
      {max !== 100 && (
        <p style={{ fontSize: "11px", color: "#aaa", marginTop: "4px" }}>
          {value} / {max} MB/s
        </p>
      )}
    </div>
  );
}

// ── Estado general ─────────────────────────────────────────────
function getSystemStatus(cpu, ram, disk) {
  if (disk > 90 || ram > 85)
    return { label: "Estado crítico", color: "#dc2626", icon: "🔴", level: "critical" };
  if (cpu > 80)
    return { label: "Atención requerida", color: "#f97316", icon: "⚠️", level: "warning" };
  return { label: "Operando con normalidad", color: "#22c55e", icon: "✅", level: "ok" };
}

// ── Modal de alerta crítica ────────────────────────────────────
function CriticalAlert({ alerts, onDismiss }) {
  if (alerts.length === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.55)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "16px",
          padding: "32px",
          maxWidth: "440px",
          width: "90%",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          borderTop: "5px solid #dc2626",
          animation: "slideIn 0.25s ease",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
          <span style={{ fontSize: "32px" }}>🚨</span>
          <div>
            <h2 style={{ margin: 0, fontSize: "20px", color: "#dc2626" }}>
              Alerta crítica del sistema
            </h2>
            <p style={{ margin: 0, fontSize: "12px", color: "#aaa" }}>
              Se requiere atención inmediata
            </p>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
          {alerts.map((alert) => (
            <div
              key={alert.metric}
              style={{
                backgroundColor: "#fff5f5",
                border: "1px solid #fecaca",
                borderRadius: "10px",
                padding: "12px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <p style={{ margin: 0, fontWeight: "700", color: "#991b1b", fontSize: "14px" }}>
                  {alert.label}
                </p>
                <p style={{ margin: 0, fontSize: "12px", color: "#b91c1c" }}>
                  {alert.description}
                </p>
              </div>
              <span style={{ fontSize: "22px", fontWeight: "800", color: "#dc2626", minWidth: "56px", textAlign: "right" }}>
                {alert.value}
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={onDismiss}
          style={{
            width: "100%",
            padding: "12px",
            backgroundColor: "#dc2626",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontWeight: "700",
            fontSize: "14px",
            cursor: "pointer",
          }}
        >
          Entendido, cerrar
        </button>

        <p style={{ margin: "14px 0 0", fontSize: "11px", color: "#bbb", textAlign: "center" }}>
          Esta alerta reaparecerá si el estado crítico persiste
        </p>
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}

// ── Banner inline ──────────────────────────────────────────────
function CriticalBanner({ alerts, onDismiss }) {
  if (alerts.length === 0) return null;

  return (
    <>
      <div
        style={{
          backgroundColor: "#fef2f2",
          border: "1px solid #fecaca",
          borderLeft: "5px solid #dc2626",
          borderRadius: "10px",
          padding: "14px 20px",
          marginBottom: "20px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          animation: "pulse 2s infinite",
        }}
      >
        <span style={{ fontSize: "20px" }}>🔴</span>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontWeight: "700", color: "#991b1b", fontSize: "14px" }}>
            Sistema en estado crítico
          </p>
          <p style={{ margin: 0, fontSize: "12px", color: "#b91c1c" }}>
            {alerts.map((a) => a.label).join(" · ")} requieren atención
          </p>
        </div>
        <button
          onClick={onDismiss}
          style={{
            background: "none",
            border: "1px solid #fca5a5",
            borderRadius: "6px",
            color: "#dc2626",
            fontSize: "12px",
            fontWeight: "600",
            padding: "6px 12px",
            cursor: "pointer",
          }}
        >
          Ignorar
        </button>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.85; }
        }
      `}</style>
    </>
  );
}

// ── Tarjeta de métrica ─────────────────────────────────────────
function MetricCard({ label, value, progress, max = 100, color, alert, alertBorderColor, statusText, statusColor, hint }) {
  return (
    <div
      style={{
        ...cardStyle,
        border: alert ? `3px solid ${alertBorderColor}` : "3px solid transparent",
      }}
    >
      <p style={{ margin: "0 0 4px", color: "#888", fontSize: "13px" }}>{label}</p>
      <h2 style={{ margin: "0 0 2px", fontSize: "28px" }}>{value}</h2>
      <ProgressBar value={progress} max={max} color={color} />
      <p style={{ margin: "10px 0 2px", fontSize: "11px", color: "#bbb" }}>{hint}</p>
      <p style={{ margin: 0, fontSize: "11px", fontWeight: "600", color: statusColor }}>{statusText}</p>
    </div>
  );
}

// ── Dashboard principal ────────────────────────────────────────
export default function Dashboard() {
  const { cpu, ram, disk, network, setCpu, setRam, setDisk, setNetwork } = useSystemStore();

  const playAlarm = useAlarmSound();

  const [cpuAlert,  setCpuAlert]  = useState(false);
  const [ramAlert,  setRamAlert]  = useState(false);
  const [diskAlert, setDiskAlert] = useState(false);

  const [now,              setNow]              = useState(new Date());
  const [history,          setHistory]          = useState([]);
  const [showModal,        setShowModal]        = useState(false);
  const [bannerDismissed,  setBannerDismissed]  = useState(false);
  const [audioUnlocked,    setAudioUnlocked]    = useState(false);

  const activeAlerts = [
    ram  > 85 && { metric: "ram",  label: "RAM",   value: `${ram}%`,  description: "Memoria saturada — umbral 85%" },
    disk > 90 && { metric: "disk", label: "Disco", value: `${disk}%`, description: "Espacio crítico — umbral 90%" },
    cpu  > 80 && { metric: "cpu",  label: "CPU",   value: `${cpu}%`,  description: "Uso elevado — umbral 80%" },
  ].filter(Boolean);

  const isInCritical = activeAlerts.length > 0;

  // ── Hora en vivo ──────────────────────────────────────────
  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(tick);
  }, []);

  // ── Simulación de monitoreo ───────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      const newCpu  = Math.floor(Math.random() * 100);
      const newRam  = Math.floor(Math.random() * 100);
      const newDisk = Math.floor(Math.random() * 100);
      const newNet  = Math.floor(Math.random() * 50);

      setCpu(newCpu);
      setRam(newRam);
      setDisk(newDisk);
      setNetwork(newNet);

      setHistory((prev) =>
        [...prev, { cpu: newCpu, ram: newRam, disk: newDisk, time: new Date() }].slice(-10)
      );
    }, 2000);
    return () => clearInterval(interval);
  }, [setCpu, setRam, setDisk, setNetwork]);

  // ── Alerta CPU ────────────────────────────────────────────
  useEffect(() => {
    if (cpu > 80 && !cpuAlert) {
      playAlarm();
      setCpuAlert(true);
      setShowModal(true);
      setBannerDismissed(false);
    }
    if (cpu <= 80) setCpuAlert(false);
  }, [cpu, cpuAlert, playAlarm]);

  // ── Alerta RAM ────────────────────────────────────────────
  useEffect(() => {
    if (ram > 85 && !ramAlert) {
      
      playAlarm();
      setRamAlert(true);
      setShowModal(true);
      setBannerDismissed(false);
    }
    if (ram <= 85) setRamAlert(false);
  }, [ram, ramAlert, playAlarm]);

  // ── Alerta Disco ──────────────────────────────────────────
  useEffect(() => {
    if (disk > 90 && !diskAlert) {
      playAlarm();
      setDiskAlert(true);
      setShowModal(true);
      setBannerDismissed(false);
    }
    if (disk <= 90) setDiskAlert(false);
  }, [disk, diskAlert, playAlarm]);

  // ── Resetear banner cuando el sistema se recupera ─────────
  useEffect(() => {
    if (!isInCritical) setBannerDismissed(false);
  }, [isInCritical]);

  const status  = getSystemStatus(cpu, ram, disk);
  const timeStr = now.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const dateStr = now.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>

      {/* Modal de alerta crítica */}
      {showModal && (
        <CriticalAlert
          alerts={activeAlerts}
          onDismiss={() => setShowModal(false)}
        />
      )}

      <Sidebar />

      <div style={{ flex: 1, padding: "30px", backgroundColor: "#f4f6f9" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
          <h1 style={{ fontSize: "32px", margin: 0 }}>Dashboard</h1>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {/* Botón activar sonido */}
            {!audioUnlocked && (
              <button
                onClick={() => setAudioUnlocked(true)}
                style={{
                  fontSize: "12px",
                  color: "#6366f1",
                  background: "white",
                  border: "1px solid #c7d2fe",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                🔔 Activar sonido
              </button>
            )}
            {audioUnlocked && (
              <span style={{ fontSize: "12px", color: "#22c55e", fontWeight: "600" }}>
                🔊 Sonido activo
              </span>
            )}

            {/* Reloj */}
            <div style={{ ...cardStyle, textAlign: "right", padding: "12px 18px" }}>
              <p style={{ margin: 0, fontSize: "11px", color: "#aaa" }}>{dateStr}</p>
              <p style={{ margin: 0, fontSize: "22px", fontWeight: "700", fontVariantNumeric: "tabular-nums", letterSpacing: "1px" }}>
                🕐 {timeStr}
              </p>
            </div>
          </div>
        </div>

        {/* Banner crítico */}
        {!showModal && isInCritical && !bannerDismissed && (
          <CriticalBanner
            alerts={activeAlerts}
            onDismiss={() => setBannerDismissed(true)}
          />
        )}

        {/* Estado General */}
        <div
          style={{
            ...cardStyle,
            display: "flex",
            alignItems: "center",
            gap: "14px",
            padding: "16px 24px",
            marginBottom: "24px",
            borderLeft: `5px solid ${status.color}`,
          }}
        >
          <span style={{ fontSize: "28px" }}>{status.icon}</span>
          <div>
            <p style={{ margin: 0, fontSize: "11px", color: "#aaa" }}>Estado General del Sistema</p>
            <p style={{ margin: 0, fontSize: "17px", fontWeight: "700", color: status.color }}>{status.label}</p>
          </div>
          <p style={{ margin: "0 0 0 auto", fontSize: "11px", color: "#bbb" }}>
            Actualización automática cada 2s
          </p>
        </div>

        {/* Tarjetas */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px", marginBottom: "24px" }}>
          <MetricCard
            label="CPU" value={`${cpu}%`} progress={cpu}
            color={cpu > 80 ? "#dc2626" : "#6366f1"}
            alert={cpu > 80} alertBorderColor="red"
            statusText={cpu > 80 ? "🔴 Estado crítico" : "● Estable"}
            statusColor={cpu > 80 ? "red" : "#22c55e"}
            hint="Threshold: 80%"
          />
          <MetricCard
            label="RAM" value={`${ram}%`} progress={ram}
            color={ram > 85 ? "#f97316" : "#6366f1"}
            alert={ram > 85} alertBorderColor="orange"
            statusText={ram > 85 ? "⚠ Memoria saturada" : "● Estable"}
            statusColor={ram > 85 ? "orange" : "#22c55e"}
            hint="Threshold: 85%"
          />
          <MetricCard
            label="Disco" value={`${disk}%`} progress={disk}
            color={disk > 90 ? "#dc2626" : "#6366f1"}
            alert={disk > 90} alertBorderColor="crimson"
            statusText={disk > 90 ? "🔴 Espacio crítico" : "● Estable"}
            statusColor={disk > 90 ? "crimson" : "#22c55e"}
            hint="Threshold: 90%"
          />
          <MetricCard
            label="Red" value={`${network} MB/s`} progress={network} max={50}
            color="#6366f1" alert={false}
            statusText="● Conexión activa" statusColor="#22c55e"
            hint="Ancho de banda máx: 50 MB/s"
          />
        </div>

        {/* Historial */}
        {history.length > 0 && (
          <div style={{ ...cardStyle, padding: "20px 24px" }}>
            <h3 style={{ margin: "0 0 14px" }}>Historial reciente</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr style={{ color: "#aaa" }}>
                    <th style={thStyle}>Hora</th>
                    <th style={thStyle}>CPU</th>
                    <th style={thStyle}>RAM</th>
                    <th style={thStyle}>Disco</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((row, i) => (
                    <tr key={i} style={{ backgroundColor: i % 2 === 0 ? "#fafafa" : "white" }}>
                      <td style={tdStyle}>{row.time.toLocaleTimeString("es-MX")}</td>
                      <td style={{ ...tdStyle, color: row.cpu  > 80 ? "red"    : "inherit" }}>{row.cpu}%</td>
                      <td style={{ ...tdStyle, color: row.ram  > 85 ? "orange" : "inherit" }}>{row.ram}%</td>
                      <td style={{ ...tdStyle, color: row.disk > 90 ? "crimson": "inherit" }}>{row.disk}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ── Estilos globales ───────────────────────────────────────────
const cardStyle = {
  backgroundColor: "white",
  padding: "20px",
  borderRadius: "12px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
};

const thStyle = {
  textAlign: "left",
  padding: "6px 10px",
  fontWeight: "600",
  borderBottom: "1px solid #eee",
};

const tdStyle = {
  padding: "6px 10px",
  borderBottom: "1px solid #f0f0f0",
};