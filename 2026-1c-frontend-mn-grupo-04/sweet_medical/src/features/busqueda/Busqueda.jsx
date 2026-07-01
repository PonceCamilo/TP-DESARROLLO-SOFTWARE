import React, { useState, useEffect } from 'react';
import { TextField, Button, MenuItem } from '@mui/material';
import { FaSearch, FaCalendarPlus } from 'react-icons/fa';
import DatePicker, { registerLocale } from 'react-datepicker';
import { es } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
import './Busqueda.css';
import turnosService from '../../services/turnosService.js';
import practicasService from "../../services/practicasService";
import medicosService from '../../services/medicosService.js';
import sedesService from '../../services/sedesService.js';
import Turno from '../../components/turno/Turno.jsx'
import ListaTurnos from "../../components/ListaTurnos/ListaTurnos.jsx";
import Paginacion from '../../components/paginacion/Paginacion.jsx';
import { PageMeta } from '../../components/metadata/PageMeta.jsx'
import { usePreseleccion } from "../../context/PreseleccionContext";

registerLocale('es', es);

const Busqueda = () => {
  const [practicas, setPracticas] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [turnosFiltrados, setTurnosFiltrados] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [errorPractica, setErrorPractica] = useState(false);
  const { agregarAPreseleccion, estaPreseleccionado } = usePreseleccion();

  const [filtros, setFiltros] = useState({
      sede: '',
      medico: '',
      rangoFechaDesde: '',
      rangoFechaHasta: '',
      practicaId: '',
  });
  const [rangoFecha, setRangoFecha] = useState([null, null]);
  const [startDate, endDate] = rangoFecha;

  useEffect(() => {
      practicasService.obtenerPracticas().then(res => setPracticas(res));
      medicosService.obtenerMedicos().then(res => setMedicos(res));
      sedesService.obtenerSedes().then(res => setSedes(res));
  }, []);

  useEffect(() => {
      if (filtros.practicaId) {
          buscar(paginaActual);
      }
  }, [paginaActual]);

  const handleFiltro = (campo) => (e) => {
    setFiltros({ ...filtros, [campo]: e.target.value });
  };

  const formatLocalDate = (date) => {
    if (!date) return '';
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const handleRangoFecha = (dates) => {
    const [start, end] = dates;
    setRangoFecha(dates);
    setFiltros({
      ...filtros,
      rangoFechaDesde: formatLocalDate(start),
      rangoFechaHasta: formatLocalDate(end)
    });
  };

  const buscar = (paginaBusqueda = paginaActual) => {
      if (!filtros.practicaId) {
          setErrorPractica(true);
          setCargando(false);
          return;
      }
      setErrorPractica(false);
      setCargando(true);
      setError(null);

      const filtrosConFecha = {
          ...filtros,
          rangoFechaDesde: filtros.rangoFechaDesde ? `${filtros.rangoFechaDesde}T00:00:00` : '',
          rangoFechaHasta: filtros.rangoFechaHasta ? `${filtros.rangoFechaHasta}T23:59:59` : '',
      };

      console.log("Filtros enviados al backend:", filtrosConFecha);

      turnosService.obtenerTurnosDisponibles(filtrosConFecha, paginaBusqueda)
          .then(res => {
              const data = (res.data || []);
              setTurnosFiltrados(data);
              setTotalPaginas(res.totalPages || 1);

              if (paginaActual !== paginaBusqueda) {
                  setPaginaActual(paginaBusqueda);
              }
          })
          .catch(err => {
              setTurnosFiltrados([]);
              console.error('Error cargando turnos:', err);
              setError(err.response?.data?.error || 'Error cargando turnos');
          })
          .finally(() => setCargando(false));
  };

  const limpiar = () => {
      setFiltros({sede: '', medico: '', rangoFechaDesde: '', rangoFechaHasta: '', practicaId: '' });
      setRangoFecha([null, null]);
      setTurnosFiltrados([]);
      setPaginaActual(1);
      setError(null);
      setErrorPractica(false);
  };

  const handleSubmit = (e) => {
      e.preventDefault();
      buscar(1);
  };

  return (
    <>
      <PageMeta
        title="Búsqueda de Turnos | NombreDeTuClinica"
        description="Buscá y preseleccioná tus turnos médicos por especialidad, sede y fecha."
      />

      <section className="busqueda-container">
        <h2 className="busqueda-titulo">Buscar Turno</h2>

        <form className="filtros-card" aria-label="Formulario de búsqueda de turnos" onSubmit={handleSubmit}>
          <fieldset className="filtros-grid" style={{ border: 'none', padding: 0, margin: 0 }}>
            <TextField select label="Médico" value={filtros.medico} onChange={handleFiltro('medico')} size="small" fullWidth>
              <MenuItem value="">Todas</MenuItem>
              {medicos.map((m, i) => <MenuItem key={i} value={m.id}>{m.nombre}</MenuItem>)}
            </TextField>

            <TextField select label="Práctica" value={filtros.practicaId} onChange={(e) => { handleFiltro('practicaId')(e); setErrorPractica(false); }} size="small" fullWidth error={errorPractica} helperText={errorPractica ? 'Seleccioná una práctica' : ''} required>
              <MenuItem value="">Todas</MenuItem>
              {practicas.map((p, i) => <MenuItem key={i} value={p.id}>{p.nombre}</MenuItem>)}
            </TextField>

            <TextField select label="Sede" value={filtros.sede} onChange={handleFiltro('sede')} size="small" fullWidth>
              <MenuItem value="">Todas</MenuItem>
              {sedes.map((s, i) => <MenuItem key={i} value={s.nombre}>{s.nombre}</MenuItem>)}
            </TextField>

            <div className="fecha-field rfechas-container">
              <label className="fecha-label">Rango de fechas</label>
              <DatePicker
                selectsRange={true}
                startDate={startDate}
                endDate={endDate}
                onChange={handleRangoFecha}
                isClearable={true}
                locale="es"
                dateFormat="dd/MM/yyyy"
                className="fecha-input"
                placeholderText="Seleccioná un rango de fechas"
              />
            </div>

            <div className="filtros-actions">
              <Button type="button" variant="outlined" onClick={limpiar} size="small" fullWidth style={{ height: '40px' }}>
                Limpiar
              </Button>
              <Button type="submit" variant="contained" startIcon={<FaSearch />} size="small" fullWidth style={{ height: '40px' }}>
                Buscar
              </Button>
            </div>
          </fieldset>
        </form>

        <div aria-live="polite" className="resultados-container">
        {cargando ? (
            <div className="spinner-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
                {Array(3).fill(0).map((_, idx) => (
                    <div key={idx} className="turno-card skeleton" style={{ padding: '1.5rem', background: 'white', borderRadius: '10px', border: '1px solid var(--border-gray)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ flex: 1 }}>
                            <div className="skeleton-line" style={{ width: '40%', height: '1.2rem', marginBottom: '0.6rem' }} />
                            <div className="skeleton-line" style={{ width: '60%', height: '0.9rem', marginBottom: '0.4rem' }} />
                            <div className="skeleton-line" style={{ width: '30%', height: '0.8rem' }} />
                        </div>
                        <div className="skeleton-box" style={{ width: '120px', height: '36px', borderRadius: '6px' }} />
                    </div>
                ))}
            </div>
        ) : error ? (
            <div className="error-busqueda">
                <span className="error-icono">⚠️</span>
                <p className="error-detalle">{error}</p>
            </div>
        ) : turnosFiltrados.length === 0 ? (
            <p className="sin-resultados">No se encontraron turnos con los filtros seleccionados.</p>
        ) : (
          <>
            <ListaTurnos>
              {turnosFiltrados.map((turno) => {
                const preseleccionado = estaPreseleccionado(turno.idTurno);
                return (
                  <Turno
                    key={turno.idTurno}
                    turno={turno}
                    showCosto={true}
                    showCobertura={true}
                    actions={
                      <button
                        type="button"
                        className={`btn-preseleccionar ${preseleccionado ? 'btn-quitar' : ''}`}
                        onClick={() => {
                          agregarAPreseleccion(turno);
                        }}
                        disabled={preseleccionado}
                        aria-label={preseleccionado ? `Turno del ${turno.fechaHoraInicio} preseleccionado` : `Preseleccionar turno del ${turno.fechaHoraInicio}`}
                      >
                        <FaCalendarPlus aria-hidden="true" style={{ marginRight: '0.4rem' }} />
                        {preseleccionado ? 'Preseleccionado' : 'Preseleccionar'}
                      </button>
                    }
                  />
                );
              })}
            </ListaTurnos>

            <Paginacion
              paginaActual={paginaActual}
              totalPaginas={totalPaginas}
              setPaginaActual={setPaginaActual}
            />

          </>
        )}
        </div>
      </section>
        </>
    );
};

export default Busqueda;
