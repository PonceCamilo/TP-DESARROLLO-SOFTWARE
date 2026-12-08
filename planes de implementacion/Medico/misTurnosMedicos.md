# Plan de Implementación: Conexión Frontend - Backend en Mis Turnos de Médicos

Este plan detalla los cambios requeridos para conectar la pantalla de próximos turnos del Médico (`MisTurnosMedico.jsx`) con el backend, permitiendo:
1. Listar los turnos reservados (`RESERVADO`) del médico logueado.
2. Confirmar la atención (marcar el turno como `REALIZADO`), lo que actualizará su estado en la base de datos de MongoDB.
3. Cancelar un turno (`CANCELADO`) enviando el motivo correspondiente.

---

## Cambios Propuestos

### Componente Frontend

#### [MODIFY] [MisTurnosMedico.jsx](file:///c:/Users/cesar/DDSW/2026-C1-DDSW/tpi/2026-1c-frontend-mn-grupo-04/sweet_medical/src/features/misTurnosMedico/MisTurnosMedico.jsx)
Modificar el componente para:
- Importar `useAuth` para consultar el ID del médico logueado.
- Importar `api` para realizar las peticiones Axios.
- Consultar los turnos activos en estado `RESERVADO` desde `/turnos?medico=DOCTOR_ID&estado=RESERVADO&limit=100`.
- Implementar la llamada a `PATCH /turnos/${id}` con el cuerpo `{ estado: 'REALIZADO' }` para marcar como completado.
- Implementar la llamada a `PATCH /turnos/${id}` con el cuerpo `{ estado: 'CANCELADO', motivo: motivoCancelacion }` para cancelar el turno.

```javascript
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUserMd, FaTimes, FaCheckCircle, FaIdCard, FaExchangeAlt } from 'react-icons/fa';
import './MisTurnosMedico.css';

export default function MisTurnosMedico() {
    const { usuario } = useAuth();
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const [turnoACompletar, setTurnoACompletar] = useState(null);

    const [turnoAReprogramar, setTurnoAReprogramar] = useState(null);
    const [nuevaFecha, setNuevaFecha] = useState('');
    const [horariosDisponibles, setHorariosDisponibles] = useState([]);
    const [horarioSeleccionado, setHorarioSeleccionado] = useState('');
    const [notificacionEnviada, setNotificacionEnviada] = useState(false);

    const [turnoACancelar, setTurnoACancelar] = useState(null);
    const [motivoCancelacion, setMotivoCancelacion] = useState('');
    const [errorCancelacion, setErrorCancelacion] = useState(false);

    const cargarTurnos = () => {
        if (!usuario?._id) return;
        setCargando(true);
        api.get(`/turnos?medico=${usuario._id}&estado=RESERVADO&limit=100`)
            .then(res => {
                const turnosRaw = res.data.data || [];
                const turnosMapeados = turnosRaw.map(t => ({
                    id: t.idTurno || t._id,
                    medico: t.medico,
                    fecha: t.fechaHoraInicio ? new Date(t.fechaHoraInicio).toLocaleDateString('es-AR', {
                        day: '2-digit', month: '2-digit', year: 'numeric'
                    }) : 'Fecha pendiente',
                    hora: t.fechaHoraInicio ? new Date(t.fechaHoraInicio).toLocaleTimeString('es-AR', {
                        hour: '2-digit', minute: '2-digit'
                    }) : 'Hora pendiente',
                    sede: t.sede?.nombre || 'Sede Central',
                    estadoReal: t.estado,
                    paciente: t.paciente,
                    practica: t.practica?.nombre || t.practica || 'Consulta',
                    especialidad: t.especialidad?.nombre || t.especialidad || 'General',
                    fechaHoraInicio: t.fechaHoraInicio
                }));
                setTurnos(turnosMapeados);
                setCargando(false);
            })
            .catch(error => {
                console.error('Error al cargar los turnos del médico:', error);
                setCargando(false);
            });
    };

    useEffect(() => {
        cargarTurnos();
    }, [usuario?._id]);

    const turnosFiltrados = turnos; // Ya vienen filtrados desde el backend por reservado

    const abrirModalCompletar = (turno) => setTurnoACompletar(turno);

    const confirmarRealizado = () => {
        api.patch(`/turnos/${turnoACompletar.id}`, { estado: 'REALIZADO' })
            .then(() => {
                cargarTurnos();
                setTurnoACompletar(null);
            })
            .catch(err => {
                console.error('Error al marcar realizado:', err);
                alert('No se pudo marcar como realizado el turno.');
            });
    };

    const confirmarCancelacion = () => {
        if (motivoCancelacion.trim() === '') {
            setErrorCancelacion(true);
            setTimeout(() => setErrorCancelacion(false), 1500);
            return;
        }

        api.patch(`/turnos/${turnoACancelar.id}`, { estado: 'CANCELADO', motivo: motivoCancelacion })
            .then(() => {
                cargarTurnos();
                setTurnoACancelar(null);
            })
            .catch(err => {
                console.error('Error al cancelar:', err);
                alert('No se pudo cancelar el turno.');
            });
    };
```

---

## Plan de Verificación

### Pruebas Manuales
1. Iniciar sesión como Médico.
2. Ir a "Mis Turnos" y verificar que liste los turnos de pacientes en estado `RESERVADO`.
3. Hacer clic en "Marcar Realizado" en un turno del paciente `cdirie`.
4. Verificar que desaparezca de la lista de pendientes del médico.
5. Iniciar sesión como el paciente `cdirie` (o buscarlo desde la pantalla de Historial de Pacientes como Médico) y verificar que el turno ahora aparezca en el "Historial Médico" con estado **Realizado**.
