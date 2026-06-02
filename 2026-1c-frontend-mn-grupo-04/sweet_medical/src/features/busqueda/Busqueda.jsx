import React, { useState, useEffect } from 'react';
import { Spinner } from 'react-bootstrap';
import { TextField, Button, MenuItem } from '@mui/material';
import { FaSearch, FaCalendarPlus } from 'react-icons/fa';
import { getTurnosDisponibles, especialidades, sedes } from '../../mockdata/turnosData.js';
import './Busqueda.css';

const coberturaLabel = {
  total: { texto: 'Cubierto', clase: 'cobertura-total' },
  parcial: { texto: 'Parcial', clase: 'cobertura-parcial' },
  'no cubierta': { texto: 'No cubierto', clase: 'cobertura-no' },
};

const Busqueda = ({ agregarAPreseleccion, preseleccion }) => {
  const [turnos, setTurnos] = useState([]);
  const [turnosFiltrados, setTurnosFiltrados] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [filtros, setFiltros] = useState({
    especialidad: '',
    sede: '',
    medico: '',
    fechaDesde: '',
    fechaHasta: '',
  });

  useEffect(() => {
    const cargar = async () => {
      const data = await getTurnosDisponibles();
      setTurnos(data);
      setTurnosFiltrados(data);
      setCargando(false);
    };
    cargar();
  }, []);

  const handleFiltro = (campo) => (e) => {
    setFiltros({ ...filtros, [campo]: e.target.value });
  };

  const buscar = () => {
    let resultado = [...turnos];
    if (filtros.especialidad)
      resultado = resultado.filter(t => t.especialidad === filtros.especialidad);
    if (filtros.sede)
      resultado = resultado.filter(t => t.sede === filtros.sede);
    if (filtros.medico)
      resultado = resultado.filter(t =>
        t.medico.toLowerCase().includes(filtros.medico.toLowerCase())
      );
    if (filtros.fechaDesde)
      resultado = resultado.filter(t => t.fecha >= filtros.fechaDesde);
    if (filtros.fechaHasta)
      resultado = resultado.filter(t => t.fecha <= filtros.fechaHasta);
    setTurnosFiltrados(resultado);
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
            {especialidades.map(e => (
                <MenuItem key={e} value={e}>{e}</MenuItem>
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
            {sedes.map(s => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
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
          <p className="resultados-count">{turnosFiltrados.length} turno(s) disponible(s)</p>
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
    </div>
  );
};

export default Busqueda;
