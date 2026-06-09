export const mockHistorialPacientes = [
    {
        idTurno: 'turno-001',
        medico: {
            nombre: 'Dr. Martín González',
            especialidad: 'Cardiología',
        },
        fechaHoraInicio: '2026-04-03T09:00:00',
        fechaHoraFin: '2026-04-03T09:30:00',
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
        costo: 8500,
        historialEstados: ['DISPONIBLE', 'RESERVADO', 'CONFIRMADO', 'REALIZADO'],
    },
    {
        idTurno: 'turno-002',
        medico: {
            nombre: 'Dr. Martín González',
            especialidad: 'Cardiología',
        },
        fechaHoraInicio: '2026-04-10T10:00:00',
        fechaHoraFin: '2026-04-10T10:40:00',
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
        costo: 3000,
        historialEstados: ['DISPONIBLE', 'RESERVADO', 'REALIZADO'],
    },
    {
        idTurno: 'turno-003',
        medico: {
            nombre: 'Dr. Martín González',
            especialidad: 'Cardiología',
        },
        fechaHoraInicio: '2026-04-22T14:00:00',
        fechaHoraFin: '2026-04-22T14:30:00',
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
        costo: 0,
        historialEstados: ['DISPONIBLE', 'RESERVADO', 'CONFIRMADO', 'REALIZADO'],
    },
    {
        idTurno: 'turno-004',
        medico: {
            nombre: 'Dr. Martín González',
            especialidad: 'Cardiología',
        },
        fechaHoraInicio: '2026-05-05T09:30:00',
        fechaHoraFin: '2026-05-05T10:00:00',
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
        costo: 5200,
        historialEstados: ['DISPONIBLE', 'RESERVADO', 'REALIZADO'],
    },
    {
        idTurno: 'turno-005',
        medico: {
            nombre: 'Dr. Martín González',
            especialidad: 'Cardiología',
        },
        fechaHoraInicio: '2026-05-19T11:00:00',
        fechaHoraFin: '2026-05-19T11:30:00',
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
        costo: 0,
        historialEstados: ['DISPONIBLE', 'RESERVADO', 'CONFIRMADO', 'REALIZADO'],
    },
    {
        idTurno: 'turno-006',
        medico: {
            nombre: 'Dr. Martín González',
            especialidad: 'Cardiología',
        },
        fechaHoraInicio: '2026-06-02T08:30:00',
        fechaHoraFin: '2026-06-02T09:00:00',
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
        costo: 2800,
        historialEstados: ['DISPONIBLE', 'RESERVADO', 'REALIZADO'],
    },
];

export const getPacientePorDni = (dni) =>
    new Promise((resolve, reject) => {
        setTimeout(() => {
            const turno = mockHistorialPacientes.find(t => t.paciente?.dni === dni);
            if (turno) {
                resolve(turno.paciente); // devuelve { idPaciente, nombre, dni, obraSocial, plan }
            } else {
                reject(new Error('Paciente no encontrado'));
            }
        }, 400);
    });

export const getTurnosPorIdPaciente = (idPaciente) =>
    new Promise((resolve) => {
        setTimeout(() => {
            const resultado = mockHistorialPacientes.filter(
                t => t.paciente?.idPaciente === idPaciente && t.estado === 'REALIZADO'
            );
            resolve(resultado);
        }, 500);
    });