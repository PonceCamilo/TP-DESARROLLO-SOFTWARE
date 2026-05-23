import {TurnosRepository} from "../repositories/turnosRepository.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Turno} from "./turno.js";
import {MedicosService} from "../services/medicosService.js";

/*
* Plan ese el siguiente:
* 1 Para generar los turnos disponibles no analizamos cada practica, sino que tomamos la practica o la especialidad que
* dure más y dividimos la disponibilidad del medico en slots de ese tiempo.
*
* 2 ya no se crean turnos duplicados, por lo que podemos persistirlos
* 3 los turnos se generan en el momento en que se crea el medico
* 4 Cuando un paciente viene a buscar un turno, se filtrar por especialidad y practica obligatoriamente me tiene
* que incluir uno de esos 2 filtros, para que yo dedspues peuda mostrarle un precio, sino especifica uno no puedo saber que precio mandarle
* 5
*
* Cambio en el modelo, la disponibilidad tiene que indicar en cual sede va a estar, sino es imposible saber en que sede se encuentra
* */

export class Agenda {

    constructor({ turnosRepository = TurnosRepository.instance() } = {}) {
        this.turnosRepository = turnosRepository
        this.medicosService = MedicosService.instance()
    }

    /*generarTurnosParaMedico(disponibilidad, medico, duracion, diasLimite = 30) {
        const turnosExistentes = this.turnosRepository.obtenerTurnosPorIdMedico(medico.idMedico);
        const fechasOcupadas = new Set(
            turnosExistentes.map(t => t.fechaHora.getTime())
        );

        const slotsDisponibles = []

        for (const disp of medico.disponibilidades) {
            const fechas = this._fechasParaDia(disp.diaSemana, diasLimite);

            for (const fecha of fechas) {
                const slots = this._generarSlotsDeDia(fecha, disp.horaDesde, disp.horaHasta, duracionTurnoEnMin);

                for (const slot of slots) {
                    if (!fechasOcupadas.has(slot.getTime())) {
                        slotsDisponibles.push(slot)
                    }
                }
            }
        }

        return slotsDisponibles;
    }*/

    // 1. Ahora recibimos la especialidad también
    generarTurnos(disponibilidad, medico, duracion, diasAGenerar = 30) {
        const turnosGenerados = [];

        const hoy = new Date();
        const diasEnum = ["DOMINGO", "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"];

        const horaDesdeEnMins = this._parsearHora(disponibilidad.horaDesde).horas * 60 + this._parsearHora(disponibilidad.horaDesde).minutos;
        const horaHastaEnMins = this._parsearHora(disponibilidad.horaHasta).horas * 60 + this._parsearHora(disponibilidad.horaHasta).minutos;

        for (let i = 0; i < diasAGenerar; i++) {
            const fechaActual = new Date(hoy);
            fechaActual.setDate(new Date(hoy).getDate() + i);

            const nombreDia = diasEnum[fechaActual.getDay()];

            if (disponibilidad.diaSemana === nombreDia) {
                let horaIterador = horaDesdeEnMins;

                while (horaIterador + duracion <= horaHastaEnMins) {
                    const fechaConHora = new Date(fechaActual);

                    const horas = Math.floor(horaIterador / 60);
                    const minutos = horaIterador % 60;

                    fechaConHora.setHours(horas, minutos, 0, 0);

                    const fechaConHoraArg = new Date(fechaConHora.getTime() + (-3 * 60) * 60000)

                    const fechaConHoraFin = new Date(fechaConHoraArg)

                    fechaConHoraFin.setMinutes(fechaConHoraFin.getMinutes() + duracion)

                    //const fechaConHoraArg = new Date(fechaConHora).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })

                    const nuevoTurno = {
                        medico: disponibilidad.medicoId,
                        fechaHoraInicio: fechaConHoraArg.toISOString(),
                        fechaHoraFin: fechaConHoraFin.toISOString(),
                        sede: disponibilidad.sede
                    };

                    turnosGenerados.push(nuevoTurno);

                    horaIterador += duracion;
                }
            }
        }

        return turnosGenerados;
    }

    generarTurnosSegun(disponibilidad) {
        if(!disponibilidad) {
            throw new Error('fallo aca 2')
        }
        return this.medicosService.obtenerMedicoPorId(disponibilidad.medicoId).then(medico => {
            let duracionTotal = 0
            medico.practicas.forEach(p => {
                if(p.duracion > duracionTotal) duracionTotal = p.duracion
            })
            return this.generarTurnos(disponibilidad, medico, duracionTotal)
        })

    }

    refrescarTurnosSegunDisponibilidadDe(medico) {
        const ahora = new Date();

        return this.turnosRepository
            .obtenerTurnosPorIdMedico(medico.idMedico)
            .then(turnos => {
                const turnosFuturos = turnos.filter(
                    turno => turno.fechaHora > ahora && turno.estado === EstadoTurno.DISPONIBLE
                )

                for (const turno of turnosFuturos) {
                    const sigue = medico.disponibilidades.some(disp => {
                        if (this._mapearDiaSemana(disp.diaSemana) !== turno.fechaHora.getDay()) return false

                        const { horas: desdeH, minutos: desdeM } = this._parsearHora(disp.horaDesde)
                        const { horas: hastaH, minutos: hastaM } = this._parsearHora(disp.horaHasta)

                        const mins = turno.fechaHora.getHours() * 60 + turno.fechaHora.getMinutes()
                        const desdeTotal = desdeH * 60 + desdeM
                        const hastaTotal = hastaH * 60 + hastaM

                        return mins >= desdeTotal && mins < hastaTotal
                    })

                    if (!sigue) {
                        this.turnosRepository.eliminarTurno(turno.idTurno).then(() => {})
                    }
                }
            })
    }

    _parsearHora(horaStr) {
        const [horas, minutos] = horaStr.split(':').map(Number);
        return { horas, minutos };
    }

    _mapearDiaSemana(diaSemana) {
        const mapa = {
            DOMINGO: 0, LUNES: 1, MARTES: 2, MIERCOLES: 3,
            JUEVES: 4, VIERNES: 5, SABADO: 6,
        };
        return mapa[diaSemana];
    }


    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}