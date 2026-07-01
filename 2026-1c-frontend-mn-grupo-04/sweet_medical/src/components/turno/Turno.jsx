import React from "react";
import {
    FaCalendarAlt, FaClock, FaMapMarkerAlt,
    FaStethoscope, FaUserMd, FaMoneyBillWave
} from "react-icons/fa";
import './Turno.css';
import TurnoDetalle from './TurnoDetalle.jsx'

const Turno = ({
                   turno,
                   showCosto = false,
                   showEspecialidad = false,
                   showCobertura = false,
                   actions // Los botones ya armados se pasan por aquí
               }) => {

    const fechaHora = turno?.fechaHoraInicio ? new Date(turno.fechaHoraInicio) : null;

    const hora = fechaHora ? fechaHora.toLocaleTimeString('es-AR', {
        hour: '2-digit', minute: '2-digit', hourCycle: 'h24'
    }) : 'Hora pendiente';

    const fecha = fechaHora ? fechaHora.toISOString().split('T')[0] : 'Fecha pendiente';


    const dateTimeISO = fechaHora ? fechaHora.toISOString() : undefined;

    const formatearTextoCobertura = (tipo) => {
        const tipos = {
            'TOTAL': 'Total',
            'PARCIAL': 'Parcial',
            'NO_CUBIERTA': 'No Cubierta'
        };
        return tipos[tipo] || tipo || 'Sin especificar';
    };


    return (
        <article className={`turno-card status-${turno?.estado?.toLowerCase() || 'desconocido'}`}>
            <div className="turno-card-body">
                <header className="doctor-info">
                    <FaUserMd className="icon-md" aria-hidden="true" />
                    <div>
                        <h3>{turno?.medico?.nombre || 'Médico de Cartilla'}</h3>
                        {showEspecialidad && (
                            <span className="insignia-especialidad">
                                {turno?.especialidad || 'General'}
                            </span>
                        )}
                    </div>
                </header>

                <div className="detalles-turno">
                    <TurnoDetalle icon={<FaCalendarAlt />}>
                        {fechaHora ? <time dateTime={dateTimeISO}>{fecha}</time> : fecha}
                    </TurnoDetalle>

                    <TurnoDetalle icon={<FaClock />}>
                        {fechaHora ? <time dateTime={dateTimeISO}>{hora} hs</time> : hora}
                    </TurnoDetalle>

                    <TurnoDetalle icon={<FaMapMarkerAlt />}>
                        {turno?.sede?.nombre || 'Sede Central'}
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
            </div>

            {actions && (
                <footer className="turno-card-actions">
                    {actions}
                </footer>
            )}
        </article>
    );
}

export default Turno;