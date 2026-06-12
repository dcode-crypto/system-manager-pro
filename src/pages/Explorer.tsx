import Sidebar from "../components/Sidebar";

export default function Explorer() {
  const files = [
    {
      nombre: "Proyecto.docx",
      tipo: "Documento",
      tamaño: "2 MB",
    },
    {
      nombre: "Imagen.png",
      tipo: "Imagen",
      tamaño: "1.5 MB",
    },
    {
      nombre: "Video.mp4",
      tipo: "Video",
      tamaño: "120 MB",
    },
  ];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
      }}
    >
      <Sidebar />

      <div
        style={{
          flex: 1,
          padding: "30px",
          backgroundColor: "#f4f6f9",
        }}
      >
        <h1>Explorador de Archivos</h1>

        <table
          style={{
            width: "100%",
            background: "white",
            marginTop: "20px",
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Tipo</th>
              <th>Tamaño</th>
            </tr>
          </thead>

          <tbody>
            {files.map((file, index) => (
              <tr key={index}>
                <td>{file.nombre}</td>
                <td>{file.tipo}</td>
                <td>{file.tamaño}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}