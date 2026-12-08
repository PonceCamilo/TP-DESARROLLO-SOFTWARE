import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { formatearFecha, formatearHora } from '../../utils/formatters';
import Turno from '../../components/turno/Turno.jsx';
import TurnoSkeleton from '../../components/turno/TurnoSkeleton.jsx';
import ListaTurnos from '../../components/ListaTurnos/ListaTurnos.jsx';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import './Historial.css';
import '../misTurnos/MisTurnos.css';

export default function Historial() {
    const { usuario } = useAuth();
    const [pantallaActiva, setPantallaActiva] = useState('realizados');
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        if (!usuario?._id) return;
        setCargando(true);
        let isMounted = true;

        api.get(`/turnos?paciente=${usuario._id}&limit=100`)
            .then(res => {
                if (isMounted) {
                    const turnosRaw = res.data.data || [];
                    const turnosMapeados = turnosRaw.map((t, idx) => ({
                        id: t.idTurno || t._id,
                        medico: t.medico,
                        especialidad: t.especialidad?.nombre || t.especialidad || 'General',
                        practica: t.practica?.nombre || t.practica || 'Consulta',
                        fecha: formatearFecha(t.fechaHoraInicio),
                        hora: formatearHora(t.fechaHoraInicio),
                        sede: t.sede?.nombre || 'Sede Central',
                        estadoReal: t.estado,
                        motivoCancelacion: t.historialEstados?.find(h => h.estado === 'CANCELADO')?.motivo || ''
                    }));
                    setTurnos(turnosMapeados);
                    setCargando(false);
                }
            })
            .catch(error => {
                console.error("Error al cargar el historial:", error);
                if (isMounted) {
                    setCargando(false);
                }
            });
        
        return () => { isMounted = false; }
    }, [usuario?._id]);

    const turnosFiltrados = turnos.filter(turno => {
        if (pantallaActiva === 'realizados') return turno.estadoReal === 'REALIZADO';
        if (pantallaActiva === 'cancelados') return turno.estadoReal === 'CANCELADO';
        return false;
    });

    return (
        <div className="historial-container">
            <PageHeader
                className="historial-header"
                titulo="Historial de Actividad"
                subtitulo="Consulte sus citas médicas pasadas y los turnos que fueron cancelados."
            />

            <div className="tabs-container">
                <button
                    className={`tab-button ${pantallaActiva === 'realizados' ? 'active' : ''}`}
                    onClick={() => setPantallaActiva('realizados')}
                >
                    Historial Médico
                </button>
                <button
                    className={`tab-button ${pantallaActiva === 'cancelados' ? 'active' : ''}`}
                    onClick={() => setPantallaActiva('cancelados')}
                >
                    Turnos Cancelados
                </button>
                <div className={`tab-indicator-historial ${pantallaActiva}`} />
            </div>

            {cargando ? (
                <div className="turnos-list">
                    <TurnoSkeleton count={3} />
                </div>
            ) : turnosFiltrados.length === 0 ? (
                <div className="no-turnos">No se encontraron turnos en esta categoría.</div>
            ) : (
                <ListaTurnos>
                    {turnosFiltrados.map(turno => (
                        <Turno
                            key={turno.id}
                            turno={turno}
                            estado={turno.estadoReal}
                            showEspecialidad
                            fecha={turno.fecha}
                            hora={turno.hora}
                            sede={turno.sede}
                            motivoCancelacion={turno.estadoReal === 'CANCELADO' ? turno.motivoCancelacion : ''}
                        />
                    ))}
                </ListaTurnos>
            )}
        </div>
    );
}
