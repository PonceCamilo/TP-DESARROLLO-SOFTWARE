import { EstadoTurno } from "./enums/estadoTurno.js"
import { TurnosRepository } from "./repositories/turnosRepository.js"

export function cargarMuestrasTurnos() {
	const turnosRepository = TurnosRepository.instance()

	return turnosRepository.borrarTodo().then(() => {
        console.log("------ turnos borrados, cargando nuevas muestras...")
// ─── ARRAY PRINCIPAL ──────────────────────────────────────────────────────────

        // ─── SEDES ───────────────────────────────────────────────────────────────────

        const sedeCentro = { nombre: "Sede Centro", direccion: "Av. Corrientes 1234, CABA" };
        const sedeNorte  = { nombre: "Sede Norte",  direccion: "Av. Cabildo 2345, CABA" };
        const sedeSur    = { nombre: "Sede Sur",    direccion: "Av. San Juan 567, CABA" };

// ─── ESPECIALIDADES ───────────────────────────────────────────────────────────

        const espCardiologia     = { nombre: "Cardiologia",    duracion: 30, costo: 12000 };
        const espClinicaMedica   = { nombre: "Clinica Medica", duracion: 20, costo: 10000 };
        const espDermatologia    = { nombre: "Dermatologia",   duracion: 25, costo: 11000 };
        const espTraumatologia   = { nombre: "Traumatologia",  duracion: 30, costo: 13000 };
        const espGinecologia     = { nombre: "Ginecologia",    duracion: 30, costo: 14000 };

// ─── PRACTICAS ────────────────────────────────────────────────────────────────

        const pracConsultaCardiologica = { nombre: "Consulta cardiologica",       tipo: "Consulta",   duracion: 30, costo: 12000 };
        const pracECG                  = { nombre: "Electrocardiograma",           tipo: "Estudio",    duracion: 20, costo: 8000  };
        const pracHolter               = { nombre: "Holter 24hs",                  tipo: "Estudio",    duracion: 20, costo: 18000 };
        const pracControlGeneral       = { nombre: "Control general",              tipo: "Consulta",   duracion: 20, costo: 10000 };
        const pracLaboratorio          = { nombre: "Laboratorio de rutina",        tipo: "Estudio",    duracion: 15, costo: 7000  };
        const pracConsultaDerma        = { nombre: "Consulta dermatologica",       tipo: "Consulta",   duracion: 25, costo: 11000 };
        const pracExtraccionLunar      = { nombre: "Extraccion de lunar",          tipo: "Procedimiento", duracion: 30, costo: 22000 };
        const pracConsultaTrauma       = { nombre: "Consulta traumatologica",      tipo: "Consulta",   duracion: 30, costo: 13000 };
        const pracRadiografiaRodilla   = { nombre: "Radiografia de rodilla",       tipo: "Estudio",    duracion: 20, costo: 15000 };
        const pracControlGine          = { nombre: "Control ginecologico anual",   tipo: "Consulta",   duracion: 30, costo: 20000 };
        const pracEcografiaPelvica     = { nombre: "Ecografia pelvica",            tipo: "Estudio",    duracion: 30, costo: 12000 };

// ─── MEDICOS ──────────────────────────────────────────────────────────────────

        const medicoAnaGomez = {
            usuario: "ana.gomez",
            matricula: "MP-12345",
            nombre: "Dra. Ana Gomez",
            especialidades: [espCardiologia],
            practica: pracConsultaCardiologica,
            sedes: [sedeCentro, sedeNorte],
            disponibilidades: [
                { diaSemana: "Lunes",    horaInicio: "09:00", horaFin: "13:00" },
                { diaSemana: "Miercoles", horaInicio: "09:00", horaFin: "17:00" },
                { diaSemana: "Viernes",  horaInicio: "09:00", horaFin: "13:00" }
            ],
            diasAVerDisponibilidades: 30
        };

        const medicoMartinRuiz = {
            usuario: "martin.ruiz",
            matricula: "MP-23456",
            nombre: "Dr. Martin Ruiz",
            especialidades: [espClinicaMedica],
            practica: pracControlGeneral,
            sedes: [sedeCentro, sedeNorte],
            disponibilidades: [
                { diaSemana: "Martes",   horaInicio: "08:00", horaFin: "14:00" },
                { diaSemana: "Jueves",   horaInicio: "08:00", horaFin: "14:00" }
            ],
            diasAVerDisponibilidades: 30
        };

        const medicoPaulaDiaz = {
            usuario: "paula.diaz",
            matricula: "MP-34567",
            nombre: "Dra. Paula Diaz",
            especialidades: [espDermatologia],
            practica: pracConsultaDerma,
            sedes: [sedeSur, sedeCentro],
            disponibilidades: [
                { diaSemana: "Lunes",    horaInicio: "14:00", horaFin: "18:00" },
                { diaSemana: "Jueves",   horaInicio: "14:00", horaFin: "18:00" }
            ],
            diasAVerDisponibilidades: 30
        };

        const medicoCarlosVega = {
            usuario: "carlos.vega",
            matricula: "MP-45678",
            nombre: "Dr. Carlos Vega",
            especialidades: [espTraumatologia],
            practica: pracConsultaTrauma,
            sedes: [sedeNorte],
            disponibilidades: [
                { diaSemana: "Martes",   horaInicio: "10:00", horaFin: "16:00" },
                { diaSemana: "Sabado",   horaInicio: "09:00", horaFin: "13:00" }
            ],
            diasAVerDisponibilidades: 60
        };

        const medicoValeriaTorres = {
            usuario: "valeria.torres",
            matricula: "MP-56789",
            nombre: "Dra. Valeria Torres",
            especialidades: [espGinecologia],
            practica: pracControlGine,
            sedes: [sedeSur, sedeCentro],
            disponibilidades: [
                { diaSemana: "Lunes",    horaInicio: "08:00", horaFin: "12:00" },
                { diaSemana: "Miercoles", horaInicio: "08:00", horaFin: "12:00" },
                { diaSemana: "Viernes",  horaInicio: "08:00", horaFin: "12:00" }
            ],
            diasAVerDisponibilidades: 90
        };

// ─── PACIENTES ────────────────────────────────────────────────────────────────

        const pacJuanPerez       = { usuario: "juan.perez",       dni: "30111222", nombre: "Juan Perez",       obraSocial: "OSDE",          plan: "310" };
        const pacMariaLopez      = { usuario: "maria.lopez",      dni: "31222333", nombre: "Maria Lopez",      obraSocial: "Swiss Medical",  plan: "Platinum" };
        const pacLucasFernandez  = { usuario: "lucas.fernandez",  dni: "32333444", nombre: "Lucas Fernandez",  obraSocial: "Galeno",         plan: "Plata" };
        const pacCarlaRomero     = { usuario: "carla.romero",     dni: "33444555", nombre: "Carla Romero",     obraSocial: "IOMA",           plan: "General" };
        const pacSofiaHerrera    = { usuario: "sofia.herrera",    dni: "34555666", nombre: "Sofia Herrera",    obraSocial: "OSDE",           plan: "210" };
        const pacAndresMolina    = { usuario: "andres.molina",    dni: "35666777", nombre: "Andres Molina",    obraSocial: "Galeno",         plan: "Oro" };
        const pacLuciaMendez     = { usuario: "lucia.mendez",     dni: "36777888", nombre: "Lucia Mendez",     obraSocial: "Swiss Medical",  plan: "Gold" };

// ─── MUESTRAS ─────────────────────────────────────────────────────────────────

        const muestras = [
            // --- DISPONIBLES ---
            {
                medico: medicoPaulaDiaz,
                paciente: null,
                fechaHora: "2029-04-28T16:00:00",
                sede: sedeSur,
                estado: EstadoTurno.DISPONIBLE,
                historialEstados: [EstadoTurno.DISPONIBLE],
                costo: null
            },
            {
                medico: medicoMartinRuiz,
                paciente: null,
                fechaHora: "2029-04-29T09:30:00",
                sede: sedeCentro,
                estado: EstadoTurno.DISPONIBLE,
                historialEstados: [EstadoTurno.DISPONIBLE],
                costo: null
            },
            {
                medico: medicoCarlosVega,
                paciente: null,
                fechaHora: "2029-04-30T15:00:00",
                sede: sedeNorte,
                estado: EstadoTurno.DISPONIBLE,
                historialEstados: [EstadoTurno.DISPONIBLE],
                costo: null
            },
            // --- RESERVADOS ---
            {
                medico: medicoMartinRuiz,
                paciente: pacMariaLopez,
                fechaHora: "2029-04-24T10:00:00",
                sede: sedeNorte,
                estado: EstadoTurno.RESERVADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO],
                costo: 10000
            },
            {
                medico: medicoAnaGomez,
                paciente: pacAndresMolina,
                fechaHora: "2029-04-25T11:30:00",
                sede: sedeCentro,
                estado: EstadoTurno.RESERVADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO],
                costo: 8000
            },
            {
                medico: medicoValeriaTorres,
                paciente: pacLuciaMendez,
                fechaHora: "2029-04-26T08:30:00",
                sede: sedeSur,
                estado: EstadoTurno.RESERVADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO],
                costo: 20000
            },
            // --- CONFIRMADOS ---
            {
                medico: medicoAnaGomez,
                paciente: pacJuanPerez,
                fechaHora: "2029-04-22T09:00:00",
                sede: sedeCentro,
                estado: EstadoTurno.CONFIRMADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO],
                costo: 12000
            },
            {
                medico: medicoCarlosVega,
                paciente: pacSofiaHerrera,
                fechaHora: "2029-04-23T14:30:00",
                sede: sedeNorte,
                estado: EstadoTurno.CONFIRMADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO],
                costo: 15000
            },
            // --- REALIZADOS ---
            {
                medico: medicoMartinRuiz,
                paciente: pacCarlaRomero,
                fechaHora: "2029-04-15T08:00:00",
                sede: sedeNorte,
                estado: EstadoTurno.REALIZADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO, EstadoTurno.REALIZADO],
                costo: 14000
            },
            {
                medico: medicoAnaGomez,
                paciente: pacJuanPerez,
                fechaHora: "2029-04-10T11:00:00",
                sede: sedeCentro,
                estado: EstadoTurno.REALIZADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO, EstadoTurno.REALIZADO],
                costo: 18000
            },
            // --- CANCELADOS ---
            {
                medico: medicoPaulaDiaz,
                paciente: pacLucasFernandez,
                fechaHora: "2029-04-21T13:00:00",
                sede: sedeSur,
                estado: EstadoTurno.CANCELADO,
                historialEstados: [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CANCELADO],
                costo: 22000
            },
            {
                medico: medicoValeriaTorres,
                paciente: pacCarlaRomero,
                fechaHora: "2029-04-20T10:00:00",
                sede: sedeCentro,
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