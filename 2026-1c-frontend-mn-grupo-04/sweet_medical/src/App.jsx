import { Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { createTheme, ThemeProvider } from '@mui/material';
import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { NotificacionesProvider } from './context/NotificacionesContext';
import Layout from './features/layout/Layout.jsx';
import Home from './features/home/Home.jsx';
import HomeMedico from './features/homeMedico/HomeMedico.jsx';
import Busqueda from './features/busqueda/Busqueda.jsx';
import Preseleccion from './features/preseleccion/Preseleccion.jsx';
import MisTurnos from './features/misTurnos/MisTurnos.jsx';
import MisTurnosMedico from './features/misTurnosMedico/MisTurnosMedico.jsx';
import Sedes from './features/sedes/Sedes.jsx';
import SedesMedico from './features/sedesMedico/SedesMedico.jsx';
import ServiciosMedico from './features/serviciosMedico/ServiciosMedico.jsx';
import Historial from './features/historial/Historial.jsx';
import LandingPage from './features/landing/LandingPage.jsx';
import MiPlan from './features/miPlan/MiPlan.jsx';
import HistorialMedico from './features/historialMedico/HistorialMedico.jsx';
import HistorialPacientes from './features/historialPacientes/HistorialPacientes.jsx';
import Disponibilidades from './features/disponibilidades/Disponibilidades.jsx';
import Notificaciones from './features/notificaciones/Notificaciones.jsx';
import NuestrosMedicos from './features/nuestrosMedicos/NuestrosMedicos.jsx';
import ProtectedRoute from "./components/auth/ProtectedRoute/ProtectedRoute";
import {PreseleccionProvider} from "./context/PreseleccionContext";

const theme = createTheme({
  palette: { 
    primary: { main: '#D32F2F' },
    secondary: { main: '#1A237E' }
  },
  typography: { fontFamily: "'Poppins', sans-serif" }
});

function App() {
  const [preseleccion, setPreseleccion] = useState([]);

  const agregarAPreseleccion = (turno) => {
    if (!preseleccion.some(t => t.idTurno === turno.idTurno)) {
      setPreseleccion([...preseleccion, turno]);
    }
  };

  const quitarDePreseleccion = (id) => {
    setPreseleccion(preseleccion.filter(t => t.idTurno !== id));
  };

  const limpiarPreseleccion = () => setPreseleccion([]);

  return (
      <AuthProvider>
        <NotificacionesProvider>
          <PreseleccionProvider>
            <ThemeProvider theme={theme}>
              <Routes>
                <Route path="/" element={<LandingPage />} />

                <Route element={<ProtectedRoute rolRequerido={"PACIENTE"} />}>
                  <Route path="/app" element={<Layout />}>
                    <Route index element={<Home />} />
                    <Route path="busqueda" element={<Busqueda />} />
                    <Route path="preseleccion" element={<Preseleccion />} />
                    <Route path="mis-turnos" element={<MisTurnos />} />
                    <Route path="sedes" element={<Sedes />} />
                    <Route path="historial" element={<Historial />} />
                    <Route path="notificaciones" element={<Notificaciones />} />
                    <Route path="mi-plan" element={<MiPlan />} />
                    <Route path="nuestros-medicos" element={<NuestrosMedicos />} />
                  </Route>
                </Route>

                <Route element={<ProtectedRoute rolRequerido={"MEDICO"} />}>
                  <Route path="/app/medico" element={<Layout preseleccion={preseleccion} />}>
                    <Route index element={<HomeMedico />} />
                    <Route path="mis-turnos" element={<MisTurnosMedico />} />
                    <Route path="sedes" element={<SedesMedico />} />
                    <Route path="nuestras-sedes" element={<Sedes />} />
                    <Route path="historial" element={<HistorialMedico />} />
                    <Route path="servicios" element={<ServiciosMedico />} />
                    <Route path="historial-pacientes" element={<HistorialPacientes />} />
                    <Route path="disponibilidades" element={<Disponibilidades />} />
                    <Route path="notificaciones" element={<Notificaciones />} />
                    <Route path="nuestros-medicos" element={<NuestrosMedicos />} />
                  </Route>
                </Route>
              </Routes>
            </ThemeProvider>
          </PreseleccionProvider>
        </NotificacionesProvider>
      </AuthProvider>
  );
}

export default App;