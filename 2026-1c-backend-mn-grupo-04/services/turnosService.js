import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Agenda} from "../models/agenda.js";

export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance(),
                    turnosValidator = TurnosValidator.instance(),
                    agenda = Agenda.instance() } = {}) {
        this.turnosRepository = turnosRepository
        this.turnosValidator = turnosValidator
        this.agenda = agenda
    }

    obtenerTurnos() {
        return this.turnosRepository.obtenerTurnos()
    }

    obtenerTurnoPorId(idTurno) {
        const id = Number(idTurno)
        return this.turnosRepository.obtenerTurnoPorId(id).then(turno => {

            return turno
        })
    }

    generarTurnosParaMedico(servicio, medico) {
        return this.agenda.generarTurnosParaMedico(servicio, medico)
    }

    crearNuevoTurno(data) {
        return this.turnosRepository.obtenerTurnos().then(turnos => {
            this.turnosValidator.validarConflictoTurnos(turnos, data)

            return this.turnosRepository.crearNuevoTurno(data)
        })
    }

    reservarTurno(idTurno, paciente, costo){
        const id = Number(idTurno)
        return this.turnosRepository.obtenerTurnoPorId(id).then(turno => {
            this.turnosValidator.validarDisponibilidadTurno(turno.estado)

            return this.turnosRepository.reservarTurno(id, paciente, costo)
        })
    }

    modificarEstadoTurno(idTurno, cambioEstadoTurno) {
        const id = Number(idTurno)

        return this.turnosRepository.obtenerTurnoPorId(id).then(turno => {

            switch(cambioEstadoTurno){
                case EstadoTurno.CANCELADO:
                    return this.cancelarTurno(turno.idTurno)
                case EstadoTurno.CONFIRMADO:
                    return this.confirmarTurno(turno.idTurno)
                case EstadoTurno.REALIZADO:
                    return this.realizarTurno(turno.idTurno)
            }
        })
    }

    cancelarTurno(turno){
        this.turnosValidator.validarTurnoCancelable(turno)

        return this.turnosRepository.modificarEstadoTurno(turno.idTurno, EstadoTurno.CANCELADO)
    }

    confirmarTurno(turno){
        this.turnosValidator.validarTurnoConfirmable(turno.estado)

        return this.turnosRepository.modificarEstadoTurno(turno.idTurno, EstadoTurno.CONFIRMADO)
    }

    realizarTurno(turno){
        this.turnosValidator.validarTurnoRealizable(turno.estado)

        return this.turnosRepository.modificarEstadoTurno(turno.idTurno, EstadoTurno.REALIZADO)
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}