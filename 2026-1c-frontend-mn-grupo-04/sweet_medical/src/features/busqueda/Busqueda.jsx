import React, { useState, useEffect } from 'react';
import { Spinner } from 'react-bootstrap';
import { TextField, Button, MenuItem } from '@mui/material';
import { FaSearch, FaCalendarPlus } from 'react-icons/fa';
import turnosService from '../../services/turnosService.js';
import './Busqueda.css';
import practicasService from "../../services/practicasService";

const coberturaLabel = {
  total: { texto: 'Cubierto', clase: 'cobertura-total' },
  parcial: { texto: 'Parcial', clase: 'cobertura-parcial' },
  'no cubierta': { texto: 'No cubierto', clase: 'cobertura-no' },
};

const Busqueda = ({ agregarAPreseleccion, preseleccion }) => {
  const [turnos, setTurnos] = useState([]);
  const [practicas, setPracticas] = useState([]);
  const [turnosFiltrados, setTurnosFiltrados] = useState([]);
  const [cargando, setCargando] = useState(true);
  // eslint-disable-next-line
  const [error, setError] = useState(null);
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalTurnos, setTotalTurnos] = useState(0);

  const [filtros, setFiltros] = useState({
    especialidad: '',
    sede: '',
    medico: '',
    fechaDesde: '',
    fechaHasta: '',
  });

  // Obtener opciones dinámicas de especialidades y sedes
  const especialidades = [...new Set(turnos.map(t => t.especialidad))] || [];
  const sedes = [...new Set(turnos.map(t => t.sede))] || [];

  const normalizar = (t) => ({
    id: t.idTurno,
    medico: t.medico?.nombre,
    practica: t.practica?.nombre,
    especialidad: t.especialidad?.nombre || t.medico?.especialidad,
    sede: t.sede?.nombre,
    fecha: t.fechaHoraInicio?.split('T')[0],
    hora: t.fechaHoraInicio?.split('T')[1]?.substring(0, 5),
    cobertura: 'no cubierta',
    costoPaciente: t.costo ?? 0,
  });

  useEffect(() => {
    setCargando(true);
    setError(null);

      practicasService.obtenerPracticas()
          .then(res => {
              setPracticas(res);
          })

    turnosService.obtenerTurnosDisponibles(filtros, paginaActual)
        .then(res => {
          const data = (res.data || []).map(normalizar);
          setTurnos(data);
          setTurnosFiltrados(data);
          setTotalPaginas(res.totalPages || 1);
          setTotalTurnos(res.total || 0);
        })
        .catch(err => {
          const mensaje = err.response?.data?.message || err.message || 'Error cargando turnos';
          console.error('Error cargando turnos:', err);
          setError(mensaje);
        })
        .finally(() => setCargando(false));
  }, [paginaActual]);

  const handleFiltro = (campo) => (e) => {
    setFiltros({ ...filtros, [campo]: e.target.value });
  };

  const buscar = () => {
    setCargando(true);
    setError(null);

    // Al buscar, siempre queremos traer los resultados desde la página 1
    turnosService.obtenerTurnosDisponibles(filtros, 1)
        .then(response => {
          const data = (response.data || []).map(normalizar);
          setTurnos(data);
          setTurnosFiltrados(data);

          // CORRECCIÓN: Leer totalPages y total desde 'response', no desde 'data'
          setTotalPaginas(response.totalPages || 1);
          setTotalTurnos(response.total || 0);
          setPaginaActual(1); // Sincroniza la UI con la página 1
        })
        .catch(err => {
          const mensaje = err.response?.data?.message || err.message || 'Error cargando turnos';
          console.error('Error cargando turnos:', err);
          setError(mensaje);
        })
        .finally(() => setCargando(false));
  };

  const limpiar = () => {
    setFiltros({ especialidad: '', sede: '', medico: '', fechaDesde: '', fechaHasta: '' });
    setTurnosFiltrados(turnos);
  };

  const estaPreseleccionado = (id) => preseleccion.some(t => t.id === id);

  return (
    <div className="busqueda-container">
      <h2 className="busqueda-titulo">Buscar Turno</h2>

      <div className="filtros-card">
        <div className="filtros-grid">
          <TextField
              label="Médico"
              value={filtros.medico}
              onChange={handleFiltro('medico')}
              size="small"
              fullWidth
          />
          <TextField
              select
              label="Especialidad"
              value={filtros.especialidad}
              onChange={handleFiltro('especialidad')}
              size="small"
              fullWidth
          >
            <MenuItem value="">Todas</MenuItem>
            {especialidades.map(esp => (
              <MenuItem key={esp} value={esp}>{esp}</MenuItem>
            ))}
          </TextField>
        <TextField
            select
            label="Practicas"
            value={filtros.practicaId}
            onChange={handleFiltro('practicaId')}
            size="small"
            fullWidth
        >
            <MenuItem value="">Todas</MenuItem>
            {practicas?.map((p, i) => (
                <MenuItem key={i} value={p.id}>{p.nombre}</MenuItem>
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
            <MenuItem value="">Todas</MenuItem>
            {sedes.map(sede => (
              <MenuItem key={sede} value={sede}>{sede}</MenuItem>
            ))}
          </TextField>
          <div className="fecha-field">
            <label className="fecha-label">Fecha desde</label>
            <input type="date" className="fecha-input"
                   value={filtros.fechaDesde}
                   onChange={handleFiltro('fechaDesde')}
                   size="small"
                   fullWidth
            />
          </div>

          <div className="fecha-field">
            <label className="fecha-label">Fecha hasta</label>
            <input type="date" className="fecha-input"
                   value={filtros.fechaHasta}
                   onChange={handleFiltro('fechaHasta')}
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
      ) : turnosFiltrados.length === 0 ? (
        <p className="sin-resultados">No se encontraron turnos con los filtros seleccionados.</p>
      ) : (
        <div className="resultados-lista">
          <p className="resultados-count">{totalTurnos} turno(s) disponible(s)</p>
          {turnosFiltrados.map((turno) => {
            const cob = coberturaLabel[turno.cobertura];
            const preseleccionado = estaPreseleccionado(turno.id);
            return (
              <div key={turno.id} className={`resultado-card ${preseleccionado ? 'preseleccionado' : ''}`}>
                <div className="resultado-info">
                  <p className="resultado-medico">{turno.medico}</p>
                  <p className="resultado-detalle">
                    {turno.especialidad} — {turno.practica}
                  </p>
                  <p className="resultado-fecha">
                    📅 {new Date(turno.fecha + 'T00:00:00').toLocaleDateString('es-AR')} a las {turno.hora}
                  </p>
                  <p className="resultado-sede">📍 {turno.sede}</p>
                </div>
                <div className="resultado-derecho">
                  <span className={`cobertura-badge ${cob.clase}`}>{cob.texto}</span>
                  <p className="resultado-costo">
                    {turno.costoPaciente === 0
                      ? <span className="costo-gratis">Sin cargo</span>
                      : <span>$ {turno.costoPaciente.toLocaleString('es-AR')}</span>
                    }
                  </p>
                  <button
                    className={`btn-preseleccionar ${preseleccionado ? 'btn-quitar' : ''}`}
                    onClick={() => agregarAPreseleccion(turno)}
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
