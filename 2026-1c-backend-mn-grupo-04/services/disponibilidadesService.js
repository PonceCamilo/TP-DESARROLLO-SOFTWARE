import { DisponibilidadesRepository } from "../repositories/disponibilidadesRepository.js"

import { DisponibilidadNotFoundError, DisponibilidadDeMedicoNotFoundError } from "../errors/disponibilidadesErrors.js"

import { DisponibilidadesValidator } from "../validators/disponibilidadesValidator.js"

import { TurnosService } from "./turnosService.js"
import {MedicosRepository} from "../repositories/medicosRepository.js";

export class DisponibilidadesService {

    constructor({disponibilidadesRepository = DisponibilidadesRepository.instance(),
                    disponibilidadesValidator = DisponibilidadesValidator.instance(),
                    turnosService = TurnosService.instance(),
                    medicosRepository = MedicosRepository.instance()
                } = {}) {

        this.disponibilidadesRepository = disponibilidadesRepository
        this.medicosRepository = medicosRepository

        this.disponibilidadesValidator = disponibilidadesValidator

        this.turnosService = turnosService
    }

    toDTO(disponibilidad) {
        return {
            id: disponibilidad.id || disponibilidad._id,
            medicoId: disponibilidad.medicoId,
            diaSemana: disponibilidad.diaSemana,
            horaDesde: disponibilidad.horaDesde,
            horaHasta: disponibilidad.horaHasta,
            sede: disponibilidad.sede
        }
    }

    obtenerDisponibilidades() {

        return this.disponibilidadesRepository.obtenerDisponibilidades().then(disponibilidades => {
            return disponibilidades.map(disponibilidad => this.toDTO(disponibilidad))
            })
    }

    obtenerDisponibilidadesPorMedicoId(medicoId) {
        return this.disponibilidadesRepository.obtenerDisponibilidadesPorMedicoId(medicoId).then(disponibilidades => {
            if (disponibilidades.length === 0) {throw new DisponibilidadDeMedicoNotFoundError(medicoId)
                }
            return disponibilidades.map(disponibilidad => this.toDTO(disponibilidad))
            })
    }

    obtenerDisponibilidadPorId(id) {
        return this.disponibilidadesRepository.obtenerDisponibilidadPorId(id).then(disponibilidad => {

            if (!disponibilidad) {throw new DisponibilidadNotFoundError(id)}

            return this.toDTO(disponibilidad)
            })
    }

    crearDisponibilidad(data) {
        this.disponibilidadesValidator.hora(data)
        return this.disponibilidadesValidator.sedes(data)
            .then(() => this.disponibilidadesValidator.superposicion(data))
            .then(() => this.disponibilidadesRepository.crearDisponibilidad(data))
            .then(nueva => this.medicosRepository.agregarDisponibilidad(data.medicoId, nueva._id)
                .then(() => nueva)
            )
            .then(nueva => this.turnosService.generarTurnos(nueva)
                .then(() => this.toDTO(nueva))
            )
    }

    modificarDisponibilidad(id, data) {
        this.disponibilidadesValidator.hora(data)

        return this.disponibilidadesRepository.modificarDisponibilidad(id, data).then(modificada => {

            if (!modificada) {throw new DisponibilidadNotFoundError(id)}
            const turnosEliminados = this.turnosService.eliminarTurnosDisponibilidadModificada(id);
            return Promise.all([turnosEliminados, turnosEliminados]).then(() => {
                return this.turnosService.generarTurnos(modificada).then(() => this.toDTO(modificada))
            })
        })
    }

    eliminarDisponibilidad(id) {

        return this.disponibilidadesRepository.eliminarDisponibilidadSoft(id).then(eliminada => {

            if (!eliminada) {
                throw new DisponibilidadNotFoundError(id)
                }

                return this.medicosRepository.eliminarDisponibilidad(eliminada.medicoId, eliminada._id)
                    .then(() => this.toDTO(eliminada))
            })
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}