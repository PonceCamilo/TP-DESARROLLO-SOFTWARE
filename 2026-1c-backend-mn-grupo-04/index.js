import { EstadoTurno } from "./enums/estadoTurno.js"
import { TurnosRepository } from "./repositories/turnosRepository.js"

export function cargarMuestrasTurnos() {
	const turnosRepository = TurnosRepository.instance()

	return turnosRepository.borrarTodo().then(() => {
        console.log("------ turnos borrados, cargando nuevas muestras...")
// ─── ARRAY PRINCIPAL ──────────────────────────────────────────────────────────

        const muestras = [
            // --- DISPONIBLES ---
            {
                medico: { idMedico: 103, nombre: "Dra. Paula Diaz" },
                paciente: null,
                fechaHora: "2029-04-28T16:00:00",
                sede: "Sede Sur",
                especialidad: "Dermatologia",
                practica: "Consulta dermatologica",
                estado: EstadoTurno.DISPONIBLE,
                historialEstados: [EstadoTurno.DISPONIBLE],
                costo: null
            },
            {
                idTurno: "6a016d0c5c3b434da808c210",
                medico: { idMedico: 102, nombre: "Dr. Martin Ruiz" },
                paciente: null,
                fechaHora: "2029-04-29T09:30:00",
                sede: "Sede Centro",
                especialidad: "Clinica Medica",
                practica: "Laboratorio de rutina",
                estado: EstadoTurno.DISPONIBLE,
                historialEstados: [EstadoTurno.DISPONIBLE],
                costo: null
            },
            {
                medico: { idMedico: 104, nombre: "Dr. Carlos Vega" },
                paciente: null,
                fechaHora: "2029-04-30T15:00:00",
                sede: "Sede Norte",
                especialidad: "Traumatologia",
                practica: "Consulta traumatologica",
                estado: EstadoTurno.DISPONIBLE,
                historialEstados: [EstadoTurno.DISPONIBLE],
                costo: null
            },
            // --- RESERVADOS ---
            {
                idTurno: '6a0165776f6d7b118e07c1ab',
                medico: { idMedico: 102, nombre: "Dr. Martin Ruiz" },
                paciente: { idPaciente: 202, nombre: "Maria Lopez", obraSocial: "Swiss Medical" },
                fechaHora: "2029-04-24T10:00:00",
                sede: "Sede Norte",
                especialidad: "Clinica Medica",
                practica: "Control general",
                estado: EstadoTurno.RESERVADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO],
                costo: 10000
            },
            {
                medico: { idMedico: 101, nombre: "Dra. Ana Gomez" },
                paciente: { idPaciente: 206, nombre: "Andres Molina", obraSocial: "Galeno" },
                fechaHora: "2029-04-25T11:30:00",
                sede: "Sede Centro",
                especialidad: "Cardiologia",
                practica: "Electrocardiograma",
                estado: EstadoTurno.RESERVADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO],
                costo: 8000
            },
            {
                medico: { idMedico: 105, nombre: "Dra. Valeria Torres" },
                paciente: { idPaciente: 207, nombre: "Lucia Mendez", obraSocial: "Swiss Medical" },
                fechaHora: "2029-04-26T08:30:00",
                sede: "Sede Sur",
                especialidad: "Ginecologia",
                practica: "Control ginecologico anual",
                estado: EstadoTurno.RESERVADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO],
                costo: 20000
            },
            // --- CONFIRMADOS ---
            {
                medico: { idMedico: 101, nombre: "Dra. Ana Gomez" },
                paciente: { idPaciente: 201, nombre: "Juan Perez", obraSocial: "OSDE" },
                fechaHora: "2029-04-22T09:00:00",
                sede: "Sede Centro",
                especialidad: "Cardiologia",
                practica: "Consulta cardiologica",
                estado: EstadoTurno.CONFIRMADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO],
                costo: 12000
            },
            {
                medico: { idMedico: 104, nombre: "Dr. Carlos Vega" },
                paciente: { idPaciente: 205, nombre: "Sofia Herrera", obraSocial: "OSDE" },
                fechaHora: "2029-04-23T14:30:00",
                sede: "Sede Norte",
                especialidad: "Traumatologia",
                practica: "Radiografia de rodilla",
                estado: EstadoTurno.CONFIRMADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO],
                costo: 15000
            },
            // --- REALIZADOS ---
            {
                medico: { idMedico: 102, nombre: "Dr. Martin Ruiz" },
                paciente: { idPaciente: 204, nombre: "Carla Romero", obraSocial: "IOMA" },
                fechaHora: "2029-04-15T08:00:00",
                sede: "Sede Norte",
                especialidad: "Clinica Medica",
                practica: "Control general",
                estado: EstadoTurno.REALIZADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO, EstadoTurno.REALIZADO],
                costo: 14000
            },
            {
                medico: { idMedico: 101, nombre: "Dra. Ana Gomez" },
                paciente: { idPaciente: 201, nombre: "Juan Perez", obraSocial: "OSDE" },
                fechaHora: "2029-04-10T11:00:00",
                sede: "Sede Centro",
                especialidad: "Cardiologia",
                practica: "Holter 24hs",
                estado: EstadoTurno.REALIZADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO, EstadoTurno.REALIZADO],
                costo: 18000
            },
            // --- CANCELADOS ---
            {

                medico: { idMedico: 103, nombre: "Dra. Paula Diaz" },
                paciente: { idPaciente: 203, nombre: "Lucas Fernandez", obraSocial: "Galeno" },
                fechaHora: "2029-04-21T13:00:00",
                sede: "Sede Sur",
                especialidad: "Dermatologia",
                practica: "Extraccion de lunar",
                estado: EstadoTurno.CANCELADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CANCELADO],
                costo: 22000
            },
            {
                medico: { idMedico: 105, nombre: "Dra. Valeria Torres" },
                paciente: { idPaciente: 204, nombre: "Carla Romero", obraSocial: "IOMA" },
                fechaHora: "2029-04-20T10:00:00",
                sede: "Sede Centro",
                especialidad: "Ginecologia",
                practica: "Ecografia pelvica",
                estado: EstadoTurno.CANCELADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO, EstadoTurno.CANCELADO],
                costo: 12000
            }
        ];

    const turnosGuardados = muestras.map(turno => turnosRepository.crearNuevoTurno(turno))

    return Promise.all(turnosGuardados).then(() => {
        console.log("muestras cargadas")

        return turnosRepository.obtenerTurnos()
    })
    // Asignar las muestras y recalcular el siguiente id para evitar ids duplicados.
    // turnosRepository.turnos = muestras
    // turnosRepository.sigId = Math.max(...muestras.map(turno => turno.idTurno)) + 1
    //
    // // `obtenerTurnos` ya devuelve una promesa; devolverla directamente es suficiente
    // return turnosRepository.obtenerTurnos()
    })
}