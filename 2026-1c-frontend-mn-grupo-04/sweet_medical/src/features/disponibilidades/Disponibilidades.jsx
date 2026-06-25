import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import disponibilidadesService from '../../services/disponibilidadesService';
import medicosService from '../../services/medicosService';
import sedesService from "../../services/sedesService";
import {
    FaClock, FaMapMarkerAlt, FaCalendarAlt,
    FaPlus, FaEdit, FaTrash, FaCheckCircle,
} from 'react-icons/fa';
import './Disponibilidades.css';

export const DIAS_SEMANA = [
    { value: 'LUNES',     label: 'Lunes' },
    { value: 'MARTES',    label: 'Martes' },
    { value: 'MIERCOLES', label: 'Miércoles' },
    { value: 'JUEVES',    label: 'Jueves' },
    { value: 'VIERNES',   label: 'Viernes' },
    { value: 'SABADO',    label: 'Sábado' },
    { value: 'DOMINGO',   label: 'Domingo' },
];

export const getDiaLabel = (value) => {
    const dia = DIAS_SEMANA.find(d => d.value === value);
    return dia ? dia.label : value;
};

const FORM_VACIO = {
    diaSemana: '',
    horaDesde: '',
    horaHasta: '',
    sedeId: '',
};

export default function Disponibilidades() {
    const { usuario } = useAuth();
    const medicoId = usuario?.perfilId;

    const [disponibilidades, setDisponibilidades] = useState([]);
    const [sedes, setSedes]                       = useState([]);
    const [cargando, setCargando]                 = useState(true);
    const [error, setError]                       = useState(null);

    const [modalFormAbierto, setModalFormAbierto]             = useState(false);
    const [modoEdicion, setModoEdicion]                       = useState(false);
    const [disponibilidadEditando, setDisponibilidadEditando] = useState(null);
    const [form, setForm]                                     = useState(FORM_VACIO);
    const [erroresForm, setErroresForm]                       = useState({});
    const [guardando, setGuardando]                           = useState(false);
    const [exitoGuardado, setExitoGuardado]                   = useState(false);
    const [errorGuardado, setErrorGuardado]                   = useState(null);

    const [disponibilidadAEliminar, setDisponibilidadAEliminar] = useState(null);
    const [eliminando, setEliminando]                           = useState(false);

    useEffect(() => {
        if (!medicoId) return;
        setCargando(true);

        Promise.all([
            disponibilidadesService.obtenerPorMedico(medicoId),
            medicosService.obtenerSedesDeMedico(medicoId),
            sedesService.obtenerSedes(),
        ])
            .then(([disps, idsSedes, todasLasSedes]) => {
                const ids = idsSedes.map(s => typeof s === 'string' ? s : (s._id ?? s.id));
                const sedesDelMedico = todasLasSedes.filter(s => ids.includes(String(s._id ?? s.id)));
                setDisponibilidades(disps);
                setSedes(sedesDelMedico);
            })
            .catch(() => setError('No se pudieron cargar las disponibilidades.'))
            .finally(() => setCargando(false));
    }, [medicoId]);

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (erroresForm[name]) setErroresForm(prev => ({ ...prev, [name]: '' }));
    };

    const validarForm = () => {
        const errores = {};
        if (!form.diaSemana) errores.diaSemana = 'Seleccioná un día.';
        if (!form.horaDesde) errores.horaDesde = 'Ingresá la hora de inicio.';
        if (!form.horaHasta) errores.horaHasta = 'Ingresá la hora de fin.';
        if (form.horaDesde && form.horaHasta && form.horaDesde >= form.horaHasta) {
            errores.horaHasta = 'La hora de fin debe ser posterior a la de inicio.';
        }
        if (!form.sedeId) errores.sedeId = 'Seleccioná una sede.';
        return errores;
    };

    const abrirModalCrear = () => {
        setModoEdicion(false);
        setDisponibilidadEditando(null);
        setForm(FORM_VACIO);
        setErroresForm({});
        setExitoGuardado(false);
        setErrorGuardado(null);
        setModalFormAbierto(true);
    };

    const abrirModalEditar = (disp) => {
        setModoEdicion(true);
        setDisponibilidadEditando(disp);
        setForm({
            diaSemana: disp.diaSemana,
            horaDesde: disp.horaDesde,
            horaHasta: disp.horaHasta,
            sedeId: disp.sede?._id ?? disp.sede,
        });
        setErroresForm({});
        setExitoGuardado(false);
        setErrorGuardado(null);
        setModalFormAbierto(true);
    };

    const cerrarModalForm = () => {
        setModalFormAbierto(false);
        setExitoGuardado(false);
        setErrorGuardado(null);
    };

    const handleGuardar = () => {
        const errores = validarForm();
        if (Object.keys(errores).length > 0) {
            setErroresForm(errores);
            return;
        }

        setGuardando(true);
        setErrorGuardado(null);

        const payload = {
            diaSemana: form.diaSemana,
            horaDesde: form.horaDesde,
            horaHasta: form.horaHasta,
            sede: form.sedeId,
        };

        const operacion = modoEdicion
            ? disponibilidadesService.modificar(disponibilidadEditando.id, payload)
            : disponibilidadesService.crear({ ...payload, medicoId });

        operacion
            .then(resultado => {
                if (modoEdicion) {
                    setDisponibilidades(prev =>
                        prev.map(d => d.id === resultado.id ? resultado : d)
                    );
                } else {
                    setDisponibilidades(prev => [...prev, resultado]);
                }
                setExitoGuardado(true);
            })
            .catch(err => {
                const msg = err.response?.data?.error || 'Ocurrió un error al guardar.';
                setErrorGuardado(msg);
            })
            .finally(() => setGuardando(false));
    };

    const abrirModalEliminar = (disp) => setDisponibilidadAEliminar(disp);

    const confirmarEliminar = () => {
        if (!disponibilidadAEliminar) return;
        console.log('Eliminando id:', disponibilidadAEliminar.id);
        setEliminando(true);

        disponibilidadesService.eliminar(disponibilidadAEliminar.id)
            .then(() => {
                setDisponibilidades(prev =>
                    prev.filter(d => d.id !== disponibilidadAEliminar.id)
                );
                setDisponibilidadAEliminar(null);
            })
            .catch(err => console.error('Error al eliminar:', err))
            .finally(() => setEliminando(false));
    };

    const nombreSedeSeleccionada = sedes.find(s => (s._id ?? s) === form.sedeId)?.nombre || form.sedeId;

    return (
        <div className="disponibilidades-container">

            <header className="disponibilidades-header">
                <div className="disponibilidades-header-text">
                    <h2>Disponibilidades</h2>
                    <p>Gestioná tus franjas horarias de atención por día y sede.</p>
                </div>
                <button className="btn-nueva-disponibilidad" onClick={abrirModalCrear}>
                    <FaPlus /> Nueva disponibilidad
                </button>
            </header>

            <div className="disponibilidades-list">
                {cargando ? (
                    Array(3).fill(0).map((_, idx) => (
                        <div key={idx} className="turno-card skeleton">
                            <div className="skeleton-line title"></div>
                            <div className="skeleton-line body"></div>
                        </div>
                    ))
                ) : error ? (
                    <div className="no-disponibilidades"><p>{error}</p></div>
                ) : disponibilidades.length === 0 ? (
                    <div className="no-disponibilidades">
                        <p>No tenés disponibilidades cargadas.</p>
                        <p className="no-disp-sub">Hacé clic en "Nueva disponibilidad" para agregar tu primera franja horaria.</p>
                    </div>
                ) : (
                    disponibilidades.map(disp => (
                        <div key={disp.id} className="disponibilidad-card">
                            <div className="disponibilidad-card-body">
                                <div className="disponibilidad-dia">
                                    <FaCalendarAlt style={{ color: 'var(--secondary-red)', fontSize: '1.1rem' }} />
                                    <span className="dia-label">{getDiaLabel(disp.diaSemana)}</span>
                                </div>
                                <div className="disponibilidad-detalle">
                                    <p><FaClock /> {disp.horaDesde} — {disp.horaHasta} hs</p>
                                    <p><FaMapMarkerAlt /> {sedes.find(s => (s._id ?? s.id) === disp.sede)?.nombre ?? disp.sede}</p>
                                </div>
                            </div>
                            <div className="disponibilidad-card-actions">
                                <button
                                    className="action-btn btn-editar"
                                    title="Editar disponibilidad"
                                    onClick={() => abrirModalEditar(disp)}
                                >
                                    <FaEdit /> Editar
                                </button>
                                <button
                                    className="action-btn btn-eliminar"
                                    title="Eliminar disponibilidad"
                                    onClick={() => abrirModalEliminar(disp)}
                                >
                                    <FaTrash /> Eliminar
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {modalFormAbierto && (
                <div className="modal-overlay">
                    <div className="modal-content modal-disponibilidad">
                        {!exitoGuardado ? (
                            <>
                                <h3>{modoEdicion ? 'Editar disponibilidad' : 'Nueva disponibilidad'}</h3>
                                <p className="warning-text">
                                    {modoEdicion
                                        ? 'Modificá los datos de la franja horaria. Los turnos existentes serán regenerados.'
                                        : 'Completá los datos para definir tu nueva franja de atención.'
                                    }
                                </p>

                                <div className="form-group">
                                    <label>Día de la semana <span className="required">*</span></label>
                                    <select
                                        name="diaSemana"
                                        className={`form-control-select ${erroresForm.diaSemana ? 'input-error' : ''}`}
                                        value={form.diaSemana}
                                        onChange={handleFormChange}
                                    >
                                        <option value="">Seleccioná un día...</option>
                                        {DIAS_SEMANA.map(d => (
                                            <option key={d.value} value={d.value}>{d.label}</option>
                                        ))}
                                    </select>
                                    {erroresForm.diaSemana && (
                                        <span className="error-message">{erroresForm.diaSemana}</span>
                                    )}
                                </div>

                                <div className="horario-row">
                                    <div className="form-group">
                                        <label>Desde <span className="required">*</span></label>
                                        <input
                                            type="time"
                                            name="horaDesde"
                                            className={`form-control ${erroresForm.horaDesde ? 'input-error' : ''}`}
                                            value={form.horaDesde}
                                            onChange={handleFormChange}
                                        />
                                        {erroresForm.horaDesde && (
                                            <span className="error-message">{erroresForm.horaDesde}</span>
                                        )}
                                    </div>
                                    <span className="horario-separador">→</span>
                                    <div className="form-group">
                                        <label>Hasta <span className="required">*</span></label>
                                        <input
                                            type="time"
                                            name="horaHasta"
                                            className={`form-control ${erroresForm.horaHasta ? 'input-error' : ''}`}
                                            value={form.horaHasta}
                                            onChange={handleFormChange}
                                        />
                                        {erroresForm.horaHasta && (
                                            <span className="error-message">{erroresForm.horaHasta}</span>
                                        )}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Sede <span className="required">*</span></label>
                                    <select
                                        name="sedeId"
                                        className={`form-control-select ${erroresForm.sedeId ? 'input-error' : ''}`}
                                        value={form.sedeId}
                                        onChange={handleFormChange}
                                    >
                                        <option value="">Seleccioná una sede...</option>
                                        {sedes.map(s => {
                                            const id = s._id ?? s;
                                            const nombre = s.nombre ?? s;
                                            return <option key={id} value={id}>{nombre}</option>;
                                        })}
                                    </select>
                                    {erroresForm.sedeId && (
                                        <span className="error-message">{erroresForm.sedeId}</span>
                                    )}
                                </div>

                                {errorGuardado && (
                                    <p className="error-message" style={{ marginBottom: '0.75rem' }}>
                                        {errorGuardado}
                                    </p>
                                )}

                                <div className="modal-actions">
                                    <button className="btn-secondary" onClick={cerrarModalForm} disabled={guardando}>
                                        Cancelar
                                    </button>
                                    <button className="btn-primary" onClick={handleGuardar} disabled={guardando}>
                                        {guardando ? 'Guardando...' : modoEdicion ? 'Guardar cambios' : 'Crear disponibilidad'}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="notificacion-enviada">
                                    <FaCheckCircle className="notificacion-icon" />
                                    <h3>{modoEdicion ? '¡Disponibilidad actualizada!' : '¡Disponibilidad creada!'}</h3>
                                    <p>
                                        {modoEdicion
                                            ? `Tu franja del ${getDiaLabel(form.diaSemana)} de ${form.horaDesde} a ${form.horaHasta} hs fue actualizada correctamente.`
                                            : `Se agregó el ${getDiaLabel(form.diaSemana)} de ${form.horaDesde} a ${form.horaHasta} hs en ${nombreSedeSeleccionada}.`
                                        }
                                    </p>
                                </div>
                                <div className="modal-actions">
                                    <button className="btn-primary" onClick={cerrarModalForm}>
                                        Entendido
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {disponibilidadAEliminar && (
                <div className="modal-overlay">
                    <div className="modal-content modal-disponibilidad">
                        <h3 className="danger-text">Eliminar disponibilidad</h3>
                        <p>¿Estás seguro que querés eliminar la siguiente franja?</p>

                        <div className="eliminar-disp-info">
                            <strong>{getDiaLabel(disponibilidadAEliminar.diaSemana)}</strong>
                            <span>
                                <FaClock style={{ marginRight: '0.35rem' }} />
                                {disponibilidadAEliminar.horaDesde} — {disponibilidadAEliminar.horaHasta} hs
                            </span>
                            <span>
                                <FaMapMarkerAlt style={{ marginRight: '0.35rem' }} />
                                {sedes.find(s => (s._id ?? s.id) === disponibilidadAEliminar.sede)?.nombre ?? disponibilidadAEliminar.sede}
                            </span>
                        </div>

                        <p className="warning-text">
                            Esta acción no se puede deshacer. Los turnos futuros generados en esta franja serán cancelados.
                        </p>

                        <div className="modal-actions">
                            <button
                                className="btn-secondary"
                                onClick={() => setDisponibilidadAEliminar(null)}
                                disabled={eliminando}
                            >
                                Cancelar
                            </button>
                            <button className="btn-danger" onClick={confirmarEliminar} disabled={eliminando}>
                                {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}