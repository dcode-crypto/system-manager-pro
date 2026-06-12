import Sidebar from "../components/Sidebar";
import { useSystemStore } from "../store/systemStore";

export default function Alerts() {
  const { alerts } = useSystemStore();

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />

      <div style={{ flex: 1, padding: 30 }}>
        <h1>Historial de Alertas</h1>

        <table width="100%">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Tipo</th>
              <th>Valor</th>
            </tr>
          </thead>

          <tbody>
            {alerts.map((alert) => (
              <tr key={alert.id}>
                <td>{alert.fecha}</td>
                <td>{alert.tipo}</td>
                <td>{alert.valor}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}