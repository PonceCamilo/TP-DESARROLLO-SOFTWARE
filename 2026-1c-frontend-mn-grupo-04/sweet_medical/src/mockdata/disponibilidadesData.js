export const mockSedes = [
    { _id: 'sede_001', nombre: 'Sede Centro' },
    { _id: 'sede_002', nombre: 'Sede Palermo' },
    { _id: 'sede_003', nombre: 'Sede Belgrano' },
];

export const mockDisponibilidades = [
    {
        id: 1,
        medicoId: 1,
        diaSemana: 'LUNES',
        horaDesde: '09:00',
        horaHasta: '12:00',
        sede: { _id: 'sede_001', nombre: 'Sede Centro' },
    },
    {
        id: 2,
        medicoId: 1,
        diaSemana: 'MIERCOLES',
        horaDesde: '14:00',
        horaHasta: '18:00',
        sede: { _id: 'sede_001', nombre: 'Sede Centro' },
    },
    {
        id: 3,
        medicoId: 1,
        diaSemana: 'VIERNES',
        horaDesde: '08:00',
        horaHasta: '11:00',
        sede: { _id: 'sede_002', nombre: 'Sede Palermo' },
    },
];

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

export const getSedes = () =>
    new Promise((resolve) => {
        setTimeout(() => resolve([...mockSedes]), 400);
    });

export const getDisponibilidadesMedico = () =>
    new Promise((resolve) => {
        setTimeout(() => resolve([...mockDisponibilidades]), 700);
    });

export const crearDisponibilidad = (data) =>
    new Promise((resolve) => {
        setTimeout(() => {
            const sedeObj = mockSedes.find(s => s._id === data.sede) || { _id: data.sede, nombre: data.sede };
            const nueva = { ...data, id: Date.now(), sede: sedeObj };
            mockDisponibilidades.push(nueva);
            resolve(nueva);
        }, 500);
    });

export const modificarDisponibilidad = (id, data) =>
    new Promise((resolve, reject) => {
        setTimeout(() => {
            const idx = mockDisponibilidades.findIndex(d => d.id === id);
            if (idx === -1) return reject(new Error('Disponibilidad no encontrada'));
            const sedeObj = data.sede
                ? mockSedes.find(s => s._id === data.sede) || { _id: data.sede, nombre: data.sede }
                : mockDisponibilidades[idx].sede;
            mockDisponibilidades[idx] = { ...mockDisponibilidades[idx], ...data, sede: sedeObj };
            resolve(mockDisponibilidades[idx]);
        }, 500);
    });

export const eliminarDisponibilidad = (id) =>
    new Promise((resolve, reject) => {
        setTimeout(() => {
            const idx = mockDisponibilidades.findIndex(d => d.id === id);
            if (idx === -1) return reject(new Error('Disponibilidad no encontrada'));
            const eliminada = mockDisponibilidades.splice(idx, 1)[0];
            resolve(eliminada);
        }, 500);
    });