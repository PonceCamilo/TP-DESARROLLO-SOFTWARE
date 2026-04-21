import { EstadoTurno } from "../enums/estadoTurno.js"
import { TurnosRepository } from "../repositories/turnosRepository.js"

export async function cargarMuestrasTurnos() {
	const turnosRepository = TurnosRepository.instance()
	const turnosActuales = await turnosRepository.obtenerTurnos()

	if (turnosActuales.length > 0) {
		return turnosActuales
	}

// ─── ARRAY PRINCIPAL ──────────────────────────────────────────────────────────

    const muestras = [
        // --- DISPONIBLE ---
        {
            medico: { idMedico: 103, nombre: "Dra. Paula Diaz", especialidad: "Dermatologia" },
            paciente: null,
            fecha: "2025-04-28",
            hora: "16:00",
            sede: "Sede Sur",
            practica: "Consulta dermatologica",
            estado: EstadoTurno.DISPONIBLE,
            historialEstados: [EstadoTurno.DISPONIBLE],
            costo: 10000
        },
        {
            medico: { idMedico: 102, nombre: "Dr. Martin Ruiz", especialidad: "Clinica Medica" },
            paciente: null,
            fecha: "2025-04-29",
            hora: "09:30",
            sede: "Sede Centro",
            practica: "Laboratorio de rutina",
            estado: EstadoTurno.DISPONIBLE,
            historialEstados: [EstadoTurno.DISPONIBLE],
            costo: 8000
        },
        {
            medico: { idMedico: 104, nombre: "Dr. Carlos Vega", especialidad: "Traumatologia" },
            paciente: null,
            fecha: "2025-04-30",
            hora: "15:00",
            sede: "Sede Norte",
            practica: "Consulta traumatologica",
            estado: EstadoTurno.DISPONIBLE,
            historialEstados: [EstadoTurno.DISPONIBLE],
            costo: 20000
        },

        // --- RESERVADO ---
        {
            medico: { idMedico: 102, nombre: "Dr. Martin Ruiz", especialidad: "Clinica Medica" },
            paciente: { idPaciente: 202, nombre: "Maria Lopez", obraSocial: "Swiss Medical" },
            fecha: "2025-04-24",
            hora: "10:00",
            sede: "Sede Norte",
            practica: "Control general",
            estado: EstadoTurno.RESERVADO,
            historialEstados: [EstadoTurno.RESERVADO],
            costo: 12000
        },
        {
            medico: { idMedico: 101, nombre: "Dra. Ana Gomez", especialidad: "Cardiologia" },
            paciente: { idPaciente: 206, nombre: "Andres Molina", obraSocial: "Galeno" },
            fecha: "2025-04-25",
            hora: "11:30",
            sede: "Sede Centro",
            practica: "Electrocardiograma",
            estado: EstadoTurno.RESERVADO,
            historialEstados: [EstadoTurno.RESERVADO],
            costo: 15000
        },
        {
            medico: { idMedico: 105, nombre: "Dra. Valeria Torres", especialidad: "Ginecologia" },
            paciente: { idPaciente: 207, nombre: "Lucia Mendez", obraSocial: "Swiss Medical" },
            fecha: "2025-04-26",
            hora: "08:30",
            sede: "Sede Sur",
            practica: "Control ginecologico anual",
            estado: EstadoTurno.RESERVADO,
            historialEstados: [EstadoTurno.RESERVADO],
            costo: 14000
        },

        // --- CONFIRMADO ---
        {
            medico: { idMedico: 101, nombre: "Dra. Ana Gomez", especialidad: "Cardiologia" },
            paciente: { idPaciente: 201, nombre: "Juan Perez", obraSocial: "OSDE" },
            fecha: "2025-04-22",
            hora: "09:00",
            sede: "Sede Centro",
            practica: "Consulta cardiologica",
            estado: EstadoTurno.CONFIRMADO,
            historialEstados: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO],
            costo: 18000
        },
        {
            medico: { idMedico: 104, nombre: "Dr. Carlos Vega", especialidad: "Traumatologia" },
            paciente: { idPaciente: 205, nombre: "Sofia Herrera", obraSocial: "OSDE" },
            fecha: "2025-04-23",
            hora: "14:30",
            sede: "Sede Norte",
            practica: "Radiografia de rodilla",
            estado: EstadoTurno.CONFIRMADO,
            historialEstados: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO],
            costo: 22000
        },

        // --- REALIZADO ---
        {
            medico: { idMedico: 102, nombre: "Dr. Martin Ruiz", especialidad: "Clinica Medica" },
            paciente: { idPaciente: 204, nombre: "Carla Romero", obraSocial: "IOMA" },
            fecha: "2025-04-15",
            hora: "08:00",
            sede: "Sede Norte",
            practica: "Control general",
            estado: EstadoTurno.REALIZADO,
            historialEstados: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO, EstadoTurno.REALIZADO],
            costo: 12000
        },
        {
            medico: { idMedico: 101, nombre: "Dra. Ana Gomez", especialidad: "Cardiologia" },
            paciente: { idPaciente: 201, nombre: "Juan Perez", obraSocial: "OSDE" },
            fecha: "2025-04-10",
            hora: "11:00",
            sede: "Sede Centro",
            practica: "Holter 24hs",
            estado: EstadoTurno.REALIZADO,
            historialEstados: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO, EstadoTurno.REALIZADO],
            costo: 25000
        },

        // --- CANCELADO ---
        {
            medico: { idMedico: 103, nombre: "Dra. Paula Diaz", especialidad: "Dermatologia" },
            paciente: { idPaciente: 203, nombre: "Lucas Fernandez", obraSocial: "Galeno" },
            fecha: "2025-04-21",
            hora: "13:00",
            sede: "Sede Sur",
            practica: "Extraccion de lunar",
            estado: EstadoTurno.CANCELADO,
            historialEstados: [EstadoTurno.RESERVADO, EstadoTurno.CANCELADO],
            costo: 10000
        },
        {
            medico: { idMedico: 105, nombre: "Dra. Valeria Torres", especialidad: "Ginecologia" },
            paciente: { idPaciente: 204, nombre: "Carla Romero", obraSocial: "IOMA" },
            fecha: "2025-04-20",
            hora: "10:00",
            sede: "Sede Centro",
            practica: "Ecografia pelvica",
            estado: EstadoTurno.CANCELADO,
            historialEstados: [EstadoTurno.CONFIRMADO, EstadoTurno.CANCELADO],
            costo: 16000
        },
    ]

	for (const turno of muestras) {
		await turnosRepository.crearTurno(turno)
	}

	return turnosRepository.obtenerTurnos()
}

