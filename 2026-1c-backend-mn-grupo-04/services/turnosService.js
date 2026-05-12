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

    toDTO(turno) {
        return {
            idTurno: turno._id,
            medico: turno.medico,
            fechaHora: turno.fechaHora,
            estado: turno.estado,
            paciente: turno.paciente,
            costo: turno.costo,
            historialEstados: turno.historialEstados,
            sede: turno.sede
        }
    }

    obtenerTurnos(filtros) {
        const { idPaciente, ...filtros } = filtros

        // si viene el idPaciente, se debe obtener el paciente y luego obtener los turnos
        // con el paciente consigo su plan y su nivel de cobertura
        //con eso calculo el precio del turno
        if (idPaciente) {
            return this.pacientesService.obtenerPorId(idPaciente).then((paciente) => {
                return this.turnosRepository.obtenerTurnos(filtros).then(turnos => {
                    const turnosConPrecio = this.turnosConPrecioSegunPaciente(paciente, turnos)
                    return turnosConPrecio.map(turno => this.toDTO(turno))
                })
            })
        }
        return this.turnosRepository.obtenerTurnos(filtros).then(turnos => {
            return turnos.map(turno => this.toDTO(turno))
        })
    }

    generarTurnosParaMedico(servicio, medico) {
        const nuevosTurnos = this.agenda.generarTurnosParaMedico(servicio, medico)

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

            return this.turnosRepository.guardarTurno(data).then(turno => {
                return this.toDTO(turno)
            })
        })
    }

    reservarTurno(turno,data){
        this.turnosValidator.validarDisponibilidadTurno(turno.estado)

        return this.turnosRepository.guardarTurno(data).then(turno => {
            return this.toDTO(turno)
        })
    }

    modificarEstadoTurno(idTurno, data) {

        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            data.historialEstados = [...turno.historialEstados, data.estado]
            switch(data.estado){
                case EstadoTurno.CANCELADO:
                    return this.cancelarTurno(turno, data)
                case EstadoTurno.CONFIRMADO:
                    return this.confirmarTurno(turno, data)
                case EstadoTurno.REALIZADO:
                    return this.realizarTurno(turno, data)
                case EstadoTurno.RESERVADO:
                    return this.reservarTurno(turno, data)
            }
        })
    }

    cancelarTurno(turno, data){
        this.turnosValidator.validarTurnoCancelable(turno)

        return this.turnosRepository.guardarTurno(data).then(turno => {
            return this.toDTO(turno)
        })
    }

    confirmarTurno(turno, data){
        this.turnosValidator.validarTurnoConfirmable(turno.estado)

        return this.turnosRepository.guardarTurno(data).then(turno => {
            return this.toDTO(turno)
        })
    }

    realizarTurno(turno, data){
        this.turnosValidator.validarTurnoRealizable(turno.estado)

        return this.turnosRepository.guardarTurno(data).then(turno => {
            return this.toDTO(turno)
        })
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
