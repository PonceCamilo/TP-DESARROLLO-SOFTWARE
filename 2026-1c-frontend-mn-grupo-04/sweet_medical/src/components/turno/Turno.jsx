import {FaCalendarAlt, FaClock, FaExchangeAlt, FaMapMarkerAlt, FaTimes, FaUserMd} from "react-icons/fa";
import React from "react";
import {FaMoneyBill1} from "react-icons/fa6";
import './Turno.css'

const Turno = ({
    turno,
    showCosto = false,
    showEspecialidad = false,
    actions = {} // en este campo hay que pasar los botones ya armados
               }) => {
    const fechaHora = new Date(turno.fechaHoraInicio);

    const hora = fechaHora.toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit'
    })

    const fecha = fechaHora.toISOString().split('T')[0]


    return <div key={turno.idTurno} className={`turno-card status-${turno.estado.toLowerCase()}`}>
        <div className="turno-card-body">
            <div className="doctor-info">
                <FaUserMd className="icon-md" />
                <div>
                    <h3>{turno.medico?.nombre || 'Médico de Cartilla'}</h3>
                    {showEspecialidad && <span className="insignia-especialidad">{turno.especialidad || 'General'}</span>}
                </div>
            </div>

            <div className="detalles-turno">
                <p><FaCalendarAlt /> {fecha || 'Fecha pendiente'}</p>
                <p><FaClock /> {hora || 'Hora pendiente'} hs</p>
                <p><FaMapMarkerAlt /> {turno.sede?.nombre || 'Sede Central'}</p>
                {showCosto && <p><FaMoneyBill1/> $ {turno.costo}</p>}
            </div>
        </div>

        {actions &&
          <div className="turno-card-actions">
            {actions}
          </div>
        }

    </div>
}

export default Turno;