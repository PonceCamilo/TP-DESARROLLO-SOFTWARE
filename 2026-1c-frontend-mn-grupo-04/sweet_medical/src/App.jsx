import { Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { createTheme, ThemeProvider } from '@mui/material';
import React, { useState } from 'react';
import Layout from './features/layout/Layout.jsx';
import Home from './features/home/Home.jsx';
import Busqueda from './features/busqueda/Busqueda.jsx';
import Preseleccion from './features/preseleccion/Preseleccion.jsx';
import MisTurnos from './features/misTurnos/MisTurnos.jsx';
import Sedes from './features/sedes/Sedes.jsx';
import Historial from './features/historial/Historial.jsx'

const theme = createTheme({
  palette: {
    primary: {
      main: '#B01C2E'
    }
  },
  typography: {
    fontFamily: "'Poppins', sans-serif"
  }
});

function App() {
  const [preseleccion, setPreseleccion] = useState([]);

  const agregarAPreseleccion = (turno) => {
    if (!preseleccion.some(t => t.id === turno.id)) {
      setPreseleccion([...preseleccion, turno]);
    }
  };

  const quitarDePreseleccion = (id) => {
    setPreseleccion(preseleccion.filter(t => t.id !== id));
  };

  const limpiarPreseleccion = () => {
    setPreseleccion([]);
  };

  return (
    <ThemeProvider theme={theme}>
      <Routes>
        <Route path="/" element={<Layout preseleccion={preseleccion} />}>
          <Route index element={<Home />} />
          <Route
            path="/busqueda"
            element={
              <Busqueda
                agregarAPreseleccion={agregarAPreseleccion}
                preseleccion={preseleccion}
              />
            }
          />
          <Route
            path="/preseleccion"
            element={
              <Preseleccion
                preseleccion={preseleccion}
                quitarDePreseleccion={quitarDePreseleccion}
                limpiarPreseleccion={limpiarPreseleccion}
              />
            }
          />
          <Route path="/mis-turnos" element={<MisTurnos />} />
          <Route path="/sedes" element={<Sedes />} />
          <Route path="/historial" element={<Historial />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;