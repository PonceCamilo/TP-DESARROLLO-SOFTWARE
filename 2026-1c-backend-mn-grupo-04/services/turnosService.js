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

            switch(cambioEstadoTurno.estado){
                case EstadoTurno.CANCELADO:
                    return this.cancelarTurno(turno, cambioEstadoTurno)
                case EstadoTurno.CONFIRMADO:
                    return this.confirmarTurno(turno, cambioEstadoTurno)
                case EstadoTurno.REALIZADO:
                    return this.realizarTurno(turno, cambioEstadoTurno)
                case EstadoTurno.RESERVADO:
                    return this.reservarTurno(turno, cambioEstadoTurno)
            }
            const turnoAActulizar = {
                idTurno: id,
                estado: cambioEstadoTurno.estado,
                paciente: cambioEstadoTurno.paciente,
                costo: cambioEstadoTurno.costo,
            }
            return this.turnosRepository.modificarEstadoTurno(turnoAActulizar)
        })
    }

    cancelarTurno(turno, cambioEstadoTurno){
        this.turnosValidator.validarTurnoCancelable(turno)

        return this.turnosRepository.modificarEstadoTurno(turno, cambioEstadoTurno)
    }
    confirmarTurno(turno, cambioEstadoTurno){
        this.turnosValidator.validarTurnoConfirmable(turno.estado)

        return this.turnosRepository.modificarEstadoTurno(turno, cambioEstadoTurno)
    }
    realizarTurno(turno, cambioEstadoTurno){
        this.turnosValidator.validarTurnoRealizable(turno.estado)

        return this.turnosRepository.modificarEstadoTurno(turno, cambioEstadoTurno)
    }
    reservarTurno(turno, cambioEstadoTurno){
        this.turnosValidator.validarTurnoReservable(turno.idTurno)

        return this.turnosRepository.modificarEstadoTurno(turno, cambioEstadoTurno)
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}