import api from '../utils/api';

export const mockHistorialPacientes = [

    {
        idTurno: 'turno-001',
        medico: { nombre: 'Dr. Martín González', especialidad: 'Cardiología' },
        fechaHoraInicio: '2026-04-03T09:00:00',
        fechaHoraFin:    '2026-04-03T09:30:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Centro', direccion: 'Av. Corrientes 1234' },
        especialidad: 'Cardiología',
        practica: 'Consulta general',
        paciente: {
            idPaciente: 'pac-01',
            nombre: 'Carlos Ramírez',
            dni: '28456123',
            obraSocial: 'OSDE',
            plan: 'Plan 410',
        },
    },
    {
        idTurno: 'turno-003',
        medico: { nombre: 'Dr. Martín González', especialidad: 'Cardiología' },
        fechaHoraInicio: '2026-04-22T14:00:00',
        fechaHoraFin:    '2026-04-22T14:30:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Belgrano', direccion: 'Cabildo 2500' },
        especialidad: 'Cardiología',
        practica: 'Consulta general',
        paciente: {
            idPaciente: 'pac-01',
            nombre: 'Carlos Ramírez',
            dni: '28456123',
            obraSocial: 'OSDE',
            plan: 'Plan 410',
        },
    },
    {
        idTurno: 'turno-007',
        medico: { nombre: 'Dra. Laura Méndez', especialidad: 'Clínica Médica' },
        fechaHoraInicio: '2026-03-15T10:00:00',
        fechaHoraFin:    '2026-03-15T10:30:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Palermo', direccion: 'Thames 1800' },
        especialidad: 'Clínica Médica',
        practica: 'Control anual',
        paciente: {
            idPaciente: 'pac-01',
            nombre: 'Carlos Ramírez',
            dni: '28456123',
            obraSocial: 'OSDE',
            plan: 'Plan 410',
        },
    },
    {
        idTurno: 'turno-008',
        medico: { nombre: 'Dr. Pablo Ortega', especialidad: 'Traumatología' },
        fechaHoraInicio: '2026-02-08T09:00:00',
        fechaHoraFin:    '2026-02-08T09:40:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Centro', direccion: 'Av. Corrientes 1234' },
        especialidad: 'Traumatología',
        practica: 'Consulta rodilla',
        paciente: {
            idPaciente: 'pac-01',
            nombre: 'Carlos Ramírez',
            dni: '28456123',
            obraSocial: 'OSDE',
            plan: 'Plan 410',
        },
    },

    {
        idTurno: 'turno-002',
        medico: { nombre: 'Dr. Martín González', especialidad: 'Cardiología' },
        fechaHoraInicio: '2026-04-10T10:00:00',
        fechaHoraFin:    '2026-04-10T10:40:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Centro', direccion: 'Av. Corrientes 1234' },
        especialidad: 'Cardiología',
        practica: 'Electrocardiograma',
        paciente: {
            idPaciente: 'pac-02',
            nombre: 'María Fernanda López',
            dni: '33712890',
            obraSocial: 'Swiss Medical',
            plan: 'Plan SMG30',
        },
    },
    {
        idTurno: 'turno-005',
        medico: { nombre: 'Dr. Martín González', especialidad: 'Cardiología' },
        fechaHoraInicio: '2026-05-19T11:00:00',
        fechaHoraFin:    '2026-05-19T11:30:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Centro', direccion: 'Av. Corrientes 1234' },
        especialidad: 'Cardiología',
        practica: 'Ecocardiograma',
        paciente: {
            idPaciente: 'pac-02',
            nombre: 'María Fernanda López',
            dni: '33712890',
            obraSocial: 'Swiss Medical',
            plan: 'Plan SMG30',
        },
    },
    {
        idTurno: 'turno-009',
        medico: { nombre: 'Dra. Valeria Ríos', especialidad: 'Dermatología' },
        fechaHoraInicio: '2026-01-20T15:00:00',
        fechaHoraFin:    '2026-01-20T15:30:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Belgrano', direccion: 'Cabildo 2500' },
        especialidad: 'Dermatología',
        practica: 'Revisión de lunares',
        paciente: {
            idPaciente: 'pac-02',
            nombre: 'María Fernanda López',
            dni: '33712890',
            obraSocial: 'Swiss Medical',
            plan: 'Plan SMG30',
        },
    },

    {
        idTurno: 'turno-004',
        medico: { nombre: 'Dr. Martín González', especialidad: 'Cardiología' },
        fechaHoraInicio: '2026-05-05T09:30:00',
        fechaHoraFin:    '2026-05-05T10:00:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Palermo', direccion: 'Thames 1800' },
        especialidad: 'Cardiología',
        practica: 'Holter 24hs',
        paciente: {
            idPaciente: 'pac-03',
            nombre: 'Jorge Alberto Sosa',
            dni: '20981345',
            obraSocial: 'IOMA',
            plan: 'Plan Básico',
        },
    },
    {
        idTurno: 'turno-010',
        medico: { nombre: 'Dr. Pablo Ortega', especialidad: 'Traumatología' },
        fechaHoraInicio: '2026-03-28T10:30:00',
        fechaHoraFin:    '2026-03-28T11:00:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Centro', direccion: 'Av. Corrientes 1234' },
        especialidad: 'Traumatología',
        practica: 'Radiografía columna',
        paciente: {
            idPaciente: 'pac-03',
            nombre: 'Jorge Alberto Sosa',
            dni: '20981345',
            obraSocial: 'IOMA',
            plan: 'Plan Básico',
        },
    },

    {
        idTurno: 'turno-006',
        medico: { nombre: 'Dr. Martín González', especialidad: 'Cardiología' },
        fechaHoraInicio: '2026-06-02T08:30:00',
        fechaHoraFin:    '2026-06-02T09:00:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Belgrano', direccion: 'Cabildo 2500' },
        especialidad: 'Cardiología',
        practica: 'Consulta general',
        paciente: {
            idPaciente: 'pac-04',
            nombre: 'Ana Paula Giménez',
            dni: '37654002',
            obraSocial: 'Galeno',
            plan: 'Plan Red',
        },
    },
    {
        idTurno: 'turno-011',
        medico: { nombre: 'Dra. Laura Méndez', especialidad: 'Clínica Médica' },
        fechaHoraInicio: '2026-05-12T12:00:00',
        fechaHoraFin:    '2026-05-12T12:30:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Palermo', direccion: 'Thames 1800' },
        especialidad: 'Clínica Médica',
        practica: 'Control anual',
        paciente: {
            idPaciente: 'pac-04',
            nombre: 'Ana Paula Giménez',
            dni: '37654002',
            obraSocial: 'Galeno',
            plan: 'Plan Red',
        },
    },
    {
        idTurno: 'turno-012',
        medico: { nombre: 'Dra. Valeria Ríos', especialidad: 'Dermatología' },
        fechaHoraInicio: '2026-04-18T16:00:00',
        fechaHoraFin:    '2026-04-18T16:30:00',
        estado: 'REALIZADO',
        sede: { nombre: 'Sede Centro', direccion: 'Av. Corrientes 1234' },
        especialidad: 'Dermatología',
        practica: 'Consulta general',
        paciente: {
            idPaciente: 'pac-04',
            nombre: 'Ana Paula Giménez',
            dni: '37654002',
            obraSocial: 'Galeno',
            plan: 'Plan Red',
        },
    },
];

export const getPacientePorDni = (dni) => {
    return api.get(`/pacientes?dni=${dni}`)
        .then(res => {
            const paciente = res.data;
            return {
                idPaciente: paciente.id,
                nombre: paciente.nombre,
                dni: paciente.dni,
                obraSocial: paciente.plan?.obraSocialId?.nombre || 'Particular',
                plan: paciente.plan?.nombre || 'Sin Plan'
            };
        })
        .catch(err => {
            if (err.response?.status === 404) {
                throw new Error('Paciente no encontrado');
            }
            throw err;
        });
};

export const getTurnosPorIdPaciente = (idPaciente) => {
    return api.get(`/turnos?paciente=${idPaciente}&limit=100`)
        .then(res => {
            const turnosRaw = res.data.data || [];
            const turnosFiltrados = turnosRaw.filter(t => t.estado === 'REALIZADO' || t.estado === 'CANCELADO');
            return turnosFiltrados.map(turno => ({
                idTurno: turno.idTurno || turno._id,
                medico: {
                    nombre: turno.medico?.nombre || 'Médico no registrado',
                    especialidad: turno.medico?.especialidad || ''
                },
                fechaHoraInicio: turno.fechaHoraInicio,
                fechaHoraFin: turno.fechaHoraFin,
                estado: turno.estado,
                sede: {
                    nombre: turno.sede?.nombre || 'Sede no asignada',
                    direccion: turno.sede?.direccion || ''
                },
                especialidad: turno.especialidad?.nombre || turno.especialidad || 'Sin Especialidad',
                practica: turno.practica?.nombre || turno.practica || 'Consulta',
                paciente: {
                    idPaciente: turno.paciente?._id || turno.paciente?.idPaciente,
                    nombre: turno.paciente?.nombre,
                    dni: turno.paciente?.dni,
                    obraSocial: turno.paciente?.obraSocial?.nombre || turno.paciente?.obraSocial || '',
                    plan: turno.paciente?.plan?.nombre || turno.paciente?.plan || ''
                },
                motivoCancelacion: turno.historialEstados?.find(h => h.estado === 'CANCELADO')?.motivo || ''
            }));
        });
};

export const getTodosLosPacientes = () => {
    return api.get('/pacientes')
        .then(res => {
            const pacientesRaw = res.data || [];
            return pacientesRaw.map(paciente => ({
                idPaciente: paciente.id,
                nombre: paciente.nombre,
                dni: paciente.dni,
                obraSocial: paciente.plan?.obraSocialId?.nombre || 'Particular',
                plan: paciente.plan?.nombre || 'Sin Plan'
            }));
        });
};