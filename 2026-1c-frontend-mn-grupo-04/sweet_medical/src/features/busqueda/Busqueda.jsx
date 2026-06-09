import React, { useState, useEffect } from 'react';
import { Spinner } from 'react-bootstrap';
import { TextField, Button, MenuItem } from '@mui/material';
import { FaSearch, FaCalendarPlus } from 'react-icons/fa';
import './Busqueda.css';
import turnosService from '../../services/turnosService.js';
import practicasService from "../../services/practicasService";
import medicosService from '../../services/medicosService.js';
import sedesService from '../../services/sedesService.js';

const Busqueda = ({ agregarAPreseleccion, preseleccion }) => {
  const [turnos, setTurnos] = useState([]);
  const [practicas, setPracticas] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [turnosFiltrados, setTurnosFiltrados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalTurnos, setTotalTurnos] = useState(0);
  const [idSeleccionados, setIdSeleccionados] = useState([]);
  const [errorPractica, setErrorPractica] = useState(false);

  const [filtros, setFiltros] = useState({
      sede: '',
      medico: '',
      rangoFechaDesde: '',
      rangoFechaHasta: '',
      practica: '',
  });

  useEffect(() => {
    setCargando(true);
    setError(null);

      practicasService.obtenerPracticas().then(res => {setPracticas(res);})
      medicosService.obtenerMedicos().then(res => setMedicos(res));
      sedesService.obtenerSedes().then(res => setSedes(res));

      buscar();
  }, [paginaActual]);

  const handleFiltro = (campo) => (e) => {
    setFiltros({ ...filtros, [campo]: e.target.value });
  };

  const buscar = () => {
      if (!filtros.practica) {
          setErrorPractica(true);
          setCargando(false);
          return;
      }
      setErrorPractica(false);

      setCargando(true);
      setError(null);

      const filtrosConFecha = {
          ...filtros,
          rangoFechaDesde: filtros.rangoFechaDesde
              ? `${filtros.rangoFechaDesde}T00:00:00`
              : '',
          rangoFechaHasta: filtros.rangoFechaHasta
              ? `${filtros.rangoFechaHasta}T23:59:59`
              : '',
      };

      console.log("Filtros enviados al backend:", filtrosConFecha); // <-- Agregá esto

    // Al buscar, siempre queremos traer los resultados desde la página 1
    turnosService.obtenerTurnosDisponibles(filtrosConFecha, paginaActual)
        .then(res => {
            const data = (res.data || []);
            setTurnos(data);
            setTurnosFiltrados(data);
            setTotalPaginas(res.totalPages || 1);
            setTotalTurnos(res.total || 0);
        })
        .catch(err => {
            setTurnos([]);
            setTurnosFiltrados([]);
            const mensaje = err.response?.data?.message || err.message || 'Error cargando turnos';
            console.error('Error cargando turnos:', err);
            setError(err.response.data.error);
        })
        .finally(() => setCargando(false));
  };

  const limpiar = () => {
    setFiltros({sede: '', medico: '', rangoFechaDesde: '', rangoFechaHasta: '', practica: '' });
    setTurnosFiltrados(turnos);
    setError(null);
  };

  const estaPreseleccionado = (id) => idSeleccionados.some(idTurno => idTurno === id);

  return (
    <div className="busqueda-container">
      <h2 className="busqueda-titulo">Buscar Turno</h2>

      <div className="filtros-card">
        <div className="filtros-grid">
          <TextField
              select
              label="Médico"
              value={filtros.medico}
              onChange={handleFiltro('medico')}
              size="small"
              fullWidth
          >
              <MenuItem value={""}>Todas</MenuItem>
              {medicos.map((m, i) => (
                  <MenuItem key={i} value={m.nombre}>{m.nombre}</MenuItem>
              ))}
          </TextField>
            <TextField
                select
                label="Practicas"
                value={filtros.practica}
                onChange={(e) => { handleFiltro('practica')(e); setErrorPractica(false); }}
                size="small"
                fullWidth
                error={errorPractica}
                helperText={errorPractica ? 'Seleccioná una práctica' : ''}
                required={true}
            >
                <MenuItem value={""}>Todas</MenuItem>
                {practicas.map((p, i) => (
                    <MenuItem key={i} value={p.nombre}>{p.nombre}</MenuItem>
                ))}
            </TextField>
          <TextField
              select
              label="Sede"
              value={filtros.sede}
              onChange={handleFiltro('sede')}
              size="small"
              fullWidth
          >
              <MenuItem value={""}>Todas</MenuItem>
              {sedes.map((s, i) => (
                  <MenuItem key={i} value={s.nombre}>{s.nombre}</MenuItem>
              ))}
          </TextField>
          <div className="fecha-field">
            <label className="fecha-label">Fecha desde</label>
            <input type="date" className="fecha-input"
                   value={filtros.rangoFechaDesde}
                   onChange={handleFiltro('rangoFechaDesde')}
                   size="small"
                   fullWidth
            />
          </div>

          <div className="fecha-field">
            <label className="fecha-label">Fecha hasta</label>
            <input type="date" className="fecha-input"
                   value={filtros.rangoFechaHasta}
                   onChange={handleFiltro('rangoFechaHasta')}
                   size="small"
                   fullWidth
            />
          </div>
        </div>
        <div className="filtros-actions">
          <Button variant="outlined" onClick={limpiar} size="small">
            Limpiar
          </Button>
          <Button variant="contained" onClick={buscar} startIcon={<FaSearch />} size="small">
            Buscar
          </Button>
        </div>
      </div>

      {cargando ? (
          <div className="spinner-wrapper">
              <Spinner />
          </div>
      ) : error ? (
          <div className="error-busqueda">
              <span className="error-icono">⚠️</span>
              <p className="error-detalle">{error}</p>
          </div>
      ) : turnosFiltrados.length === 0 ? (
          <p className="sin-resultados">No se encontraron turnos con los filtros seleccionados.</p>
      ) : (
        <div className="resultados-lista">
          <p className="resultados-count">{totalTurnos} turno(s) disponible(s)</p>
          {turnosFiltrados.map((turno) => {
            const preseleccionado = estaPreseleccionado(turno.idTurno);
            return (
              <div key={turno.idTurno} className={`resultado-card ${preseleccionado ? 'preseleccionado' : ''}`}>
                <div className="resultado-info">
                  <p className="resultado-medico">{turno.medico.nombre}</p>
                  <p className="resultado-detalle">
                     {turno.practica.nombre}
                  </p>
                  <p className="resultado-fecha">
                    📅 {new Date(turno.fechaHoraInicio).toLocaleString('es-AR', {
                      dateStyle: 'short',
                      timeStyle: 'short'
                  })}
                  </p>
                  <p className="resultado-sede">📍 {turno.sede.nombre}</p>
                </div>
                <div className="resultado-derecho">
                  <p className="resultado-costo">
                    {turno.costo === 0
                      ? <span className="costo-gratis">Sin cargo</span>
                      : <span>$ {turno.costo.toLocaleString('es-AR')}</span>
                    }
                  </p>
                  <button
                    className={`btn-preseleccionar ${preseleccionado ? 'btn-quitar' : ''}`}
                    onClick={() => {agregarAPreseleccion(turno)
                        setIdSeleccionados(prev => [...prev, turno.idTurno])}}
                    disabled={preseleccionado}
                  >
                    <FaCalendarPlus style={{ marginRight: '0.4rem' }} />
                    {preseleccionado ? 'Preseleccionado' : 'Preseleccionar'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="paginacion">
        <button
            className="paginacion-btn"
            disabled={paginaActual === 1}
            onClick={() => setPaginaActual(1)}
        >
          «
        </button>
        <button
            className="paginacion-btn"
            disabled={paginaActual === 1}
            onClick={() => setPaginaActual(p => p - 1)}
        >
          ‹
        </button>

        <span className="paginacion-info">
    Página <strong>{paginaActual}</strong> de <strong>{totalPaginas}</strong>
  </span>

        <button
            className="paginacion-btn"
            disabled={paginaActual === totalPaginas}
            onClick={() => setPaginaActual(p => p + 1)}
        >
          ›
        </button>
        <button
            className="paginacion-btn"
            disabled={paginaActual === totalPaginas}
            onClick={() => setPaginaActual(totalPaginas)}
        >
          »
        </button>
      </div>
    </div>
  );
};

export default Busqueda;
