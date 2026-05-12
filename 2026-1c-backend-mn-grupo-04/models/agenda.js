import {TurnosRepository} from "../repositories/turnosRepository.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Turno} from "./turno.js";

export class Agenda {

    constructor({ turnosRepository = TurnosRepository.instance() } = {}) {
        this.turnosRepository = turnosRepository
    }

    generarTurnosParaMedico(medico) {
        const turnosSegunEspecialidad = medico.especialidades.map( especialidad => {
            return this.obtenerSlotsDisponibles(especialidad, medico)
        })

        const turnosSegunPracticas = medico.practicas.map( practica => {
            return this.obtenerSlotsDisponibles(practica, medico)
        })

        return [turnosSegunEspecialidad, turnosSegunPracticas].flat(2)
    }

    obtenerSlotsDisponibles(servicio, medico) {
        const turnosExistentes = this.turnosRepository.obtenerTurnosPorIdMedico(medico.idMedico);
        const fechasOcupadas = new Set(
            turnosExistentes.map(t => t.fechaHora.getTime())
        );

        const slotsDisponibles = [];

        medico.disponibilidades.forEach(disp => {
            const fechas = this._fechasParaDia(disp.diaSemana, medico.diasAVerDisponibilidades);

            fechas.forEach(fecha => {
                const slots = this._generarSlotsDeDia(fecha, disp.horaDesde, disp.horaHasta, servicio.duracion);

                slots
                    .filter(slot => !fechasOcupadas.has(slot.getTime()))
                    .forEach(slot => slotsDisponibles.push(new Turno(medico, slot, medico.sede)));
            });
        });

        return slotsDisponibles;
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

    _fechasParaDia(diaSemana, diasHorizonte = 30) {
        const diaObjetivo = this._mapearDiaSemana(diaSemana);
        const fechas = [];
        const cursor = new Date();
        cursor.setHours(0, 0, 0, 0);

        for (let i = 0; i < diasHorizonte; i++) {
            if (cursor.getDay() === diaObjetivo) {
                fechas.push(new Date(cursor));
            }
            cursor.setDate(cursor.getDate() + 1);
        }

        return fechas;
    }

    _generarSlotsDeDia(fecha, horaDesde, horaHasta, duracionMins) {
        const slots = [];
        const inicio = this._parsearHora(horaDesde);
        const fin = this._parsearHora(horaHasta);

        const cursor = new Date(fecha);
        cursor.setHours(inicio.horas, inicio.minutos, 0, 0);

        const limiteFin = new Date(fecha);
        limiteFin.setHours(fin.horas, fin.minutos, 0, 0);

        while (cursor < limiteFin) {
            const slotFin = new Date(cursor.getTime() + duracionMins * 60000);
            if (slotFin <= limiteFin) {
                slots.push(new Date(cursor));
            }
            cursor.setMinutes(cursor.getMinutes() + duracionMins);
        }

        return slots;
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}