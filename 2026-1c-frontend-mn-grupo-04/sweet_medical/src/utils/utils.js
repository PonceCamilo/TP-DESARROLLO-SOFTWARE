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