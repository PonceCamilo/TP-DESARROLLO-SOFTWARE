import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Agenda} from "../models/agenda.js";
import {EstadoTurnoNoDisponible} from "../errors/turnoErrors.js";
export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance(),
                    turnosValidator = TurnosValidator.instance(),
                    agenda = Agenda.instance() } = {}) {
        this.turnosRepository = turnosRepository
        this.turnosValidator = turnosValidator
        this.agenda = agenda
    }

    toDTO(turno) {
        return {
            idTurno: turno._id,
            medico: turno.medico,
            fechaHora: turno.fechaHora,
            sede: turno.sede,
            estado: turno.estado,
            historialEstados: turno.historialEstados,
            paciente: turno.paciente,
            costo: turno.costo
        }
    }

    obtenerTurnos() {
        return this.turnosRepository.obtenerTurnos().then(turnos => {
            return turnos.map(turno => this.toDTO(turno))
        })
    }

    obtenerTurnoPorId(idTurno) {
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            this.turnosValidator.validarExistenciaTurno(turno)

            return this.toDTO(turno)
        })
    }

    generarTurnosParaMedico(medico) {
        const nuevosTurnos = this.agenda.generarTurnosParaMedico(medico)

        const promesasNuevosTurnos = nuevosTurnos.map(turno => {
            return this.turnosRepository.guardarTurno(turno)
        })

        return Promise.all(promesasNuevosTurnos).then(turnos => {
            return turnos.map(turno => this.toDTO(turno))
        })
    }

    crearNuevoTurno(data) {
        return this.turnosRepository.obtenerTurnos({}).then(turnos => {
            this.turnosValidator.validarConflictoTurnos(turnos, data)

            return this.turnosRepository.crearNuevoTurno(data).then(turno => {
                return this.toDTO(turno)
            })
        })
    }

    reservarTurno(idTurno, paciente, costo){
        return this.turnosRepository.reservarTurno(idTurno, paciente, costo).then(turno => {
            this.turnosValidator.validarExistenciaTurno(turno)

            return this.toDTO(turno)
        })
    }

    modificarEstadoTurno(idTurno, cambioEstadoTurno) {
        const id = Number(idTurno)

        this.turnosValidator.validarIdTurnosEnviados(idTurno, cambioEstadoTurno.turno.idTurno)

        return this.turnosRepository.obtenerTurnoPorId(id).then(turno => {
            this.turnosValidator.validarExistenciaTurno(turno)

            turno.historialEstados = [...turno.historialEstados, cambioEstadoTurno.estado]

            switch(cambioEstadoTurno.estado){
                case EstadoTurno.CANCELADO:
                    this.cancelarTurno(cambioEstadoTurno.turno)
                    break
                case EstadoTurno.CONFIRMADO:
                    this.confirmarTurno(cambioEstadoTurno.turno)
                    break
                case EstadoTurno.REALIZADO:
                    this.realizarTurno(cambioEstadoTurno.turno)
                    break
                default:
                    throw new EstadoTurnoNoDisponible(cambioEstadoTurno.estado)
            }

            return this.toDTO(turno)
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