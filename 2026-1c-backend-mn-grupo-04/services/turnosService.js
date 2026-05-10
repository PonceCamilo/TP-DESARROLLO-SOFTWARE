import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Agenda} from "../models/agenda.js";
import {NivelDeCobertura} from "../enums/nivelDeCobertura.js";

export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance(),
                    turnosValidator = TurnosValidator.instance(),
                    agenda = Agenda.instance() } = {}) {
        this.turnosRepository = turnosRepository
        this.turnosValidator = turnosValidator
        this.agenda = agenda
    }

    obtenerTurnos(filtros) {
        const { idPaciente, ...filtros } = filtros

        if (idPaciente) {
            return this.pacientesService.obtenerPorId(idPaciente).then((paciente) => {
                return this.turnosRepository.obtenerTurnos(filtros).then(turnos => {
                    return this.turnosConPrecioSegunPaciente(paciente, turnos)
                })
            })
        }
        return this.turnosRepository.obtenerTurnos(filtros)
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
                    return this.cancelarTurno(turno)
                case EstadoTurno.CONFIRMADO:
                    return this.confirmarTurno(turno)
                case EstadoTurno.REALIZADO:
                    return this.realizarTurno(turno)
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

    turnosConPrecioSegunPaciente(paciente, turnos) {
        const plan = paciente.plan

        return turnos.map(turno => {
            const nivelCobertura = turno.especialidad ?
                plan.obtenerCoberturaEspecialidad(turno.especialidad) :
                plan.obtenerCoberturaPractica(turno.practica)

            const costo = turno.especialidad ? turno.especialidad.costo : turno.practica.costo

            turno.nivelCobertura = nivelCobertura

            switch (nivelCobertura) {
                case NivelDeCobertura.TOTAL: {
                    turno.costo = 0
                }
                break;
                case nivelCobertura.PARCIAL: {
                    turno.costo = costo * 0.5
                }
                break;
                case NivelDeCobertura.NO_CUBIERTA : {
                    turno.costo = costo
                }
                break;
            }

            return turno
        })
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}