import React from "react";
import {
    FaCalendarAlt, FaClock, FaMapMarkerAlt,
    FaStethoscope, FaUserMd, FaMoneyBillWave
} from "react-icons/fa";
import './Turno.css';
import TurnoDetalle from './TurnoDetalle.jsx'

const obtenerSede = (turno) => {
    if (!turno?.sede) return null;
    return typeof turno.sede === 'string' ? turno.sede : turno.sede?.nombre;
};

// Card genérica para mostrar un turno. Además del caso "turno disponible
// para reservar" (Busqueda), soporta overrides de ícono/título/subtítulo,
// fecha/hora/sede ya formateadas, una fila extra de detalle, badge de
// estado (Realizado/Cancelado) y motivo de cancelación, para poder
// reutilizarse también en MisTurnos, MisTurnosMedico, Historial,
// HistorialMedico e HistorialPacientes.
const Turno = ({
                   turno,
                   estado,
                   icon = <FaUserMd className="icon-md" aria-hidden="true" />,
                   titulo,
                   subtitulo,
                   showCosto = false,
                   showEspecialidad = false,
                   showCobertura = false,
                   fecha: fechaOverride,
                   hora: horaOverride,
                   sede: sedeOverride,
                   detalleInicial,
                   extraDetalle,
                   motivoCancelacion,
                   badge,
                   actions // Los botones ya armados se pasan por aquí
               }) => {

    const fechaHora = turno?.fechaHoraInicio ? new Date(turno.fechaHoraInicio) : null;

    const horaCalculada = fechaHora ? fechaHora.toLocaleTimeString('es-AR', {
        hour: '2-digit', minute: '2-digit', hourCycle: 'h24'
    }) : 'Hora pendiente';

    const fechaCalculada = fechaHora ? fechaHora.toISOString().split('T')[0] : 'Fecha pendiente';

    const dateTimeISO = fechaHora ? fechaHora.toISOString() : undefined;

    const sede = sedeOverride ?? obtenerSede(turno) ?? 'Sede Central';
    const estadoFinal = estado ?? turno?.estado;

    const formatearTextoCobertura = (tipo) => {
        const tipos = {
            'TOTAL': 'Total',
            'PARCIAL': 'Parcial',
            'NO_CUBIERTA': 'No Cubierta'
        };
        return tipos[tipo] || tipo || 'Sin especificar';
    };


    return (
        <article className={`turno-card status-${estadoFinal?.toLowerCase() || 'desconocido'}`}>
            <div className="turno-card-body">
                <header className="doctor-info">
                    {icon}
                    <div>
                        <h3>{titulo ?? (turno?.medico?.nombre || 'Médico de Cartilla')}</h3>
                        {(subtitulo || showEspecialidad) && (
                            <span className="insignia-especialidad">
                                {subtitulo ?? (turno?.especialidad || 'General')}
                            </span>
                        )}
                    </div>
                </header>

                <div className="detalles-turno">
                    {detalleInicial}

                    <TurnoDetalle icon={<FaCalendarAlt />}>
                        {fechaOverride
                            ? fechaOverride
                            : (fechaHora ? <time dateTime={dateTimeISO}>{fechaCalculada}</time> : fechaCalculada)}
                    </TurnoDetalle>

                    <TurnoDetalle icon={<FaClock />}>
                        {horaOverride
                            ? `${horaOverride} hs`
                            : (fechaHora ? <time dateTime={dateTimeISO}>{horaCalculada} hs</time> : horaCalculada)}
                    </TurnoDetalle>

                    <TurnoDetalle icon={<FaMapMarkerAlt />}>
                        {sede}
                    </TurnoDetalle>

                    {showCosto && (
                        <TurnoDetalle icon={<FaMoneyBillWave />}>
                            {turno.costo === 0 ? "Sin costo" : `$ ${turno.costo}`}
                        </TurnoDetalle>
                    )}

                    {showCobertura && (
                        <TurnoDetalle icon={<FaStethoscope />}>
                            Cobertura {formatearTextoCobertura(turno?.tipoCobertura)}
                        </TurnoDetalle>
                    )}
                </div>

                {extraDetalle}

                {motivoCancelacion && (
                    <div className="motivo-cancelacion-box">
                        <strong>Motivo:</strong> {motivoCancelacion}
                    </div>
                )}
            </div>

            {badge}

            {actions && (
                <footer className="turno-card-actions">
                    {actions}
                </footer>
            )}
        </article>
    );
}

export default Turno;
