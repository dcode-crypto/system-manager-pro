import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Dashboard from "./pages/Dashboard";
import Explorer from "./pages/Explorer";
import Processes from "./pages/Processes";
import Reports from "./pages/Reports";
function App() {
  return (
   <BrowserRouter>
  <>
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/explorer" element={<Explorer />} />
      <Route path="/processes" element={<Processes />} />
      <Route path="/reports" element={<Reports />} />
    </Routes>

    <ToastContainer position="top-right" />
  </>
</BrowserRouter>
  );
}

export default App;