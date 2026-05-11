import { DisponibilidadesRepository } from "../repositories/disponibilidadesMongoRepository.js"

import { DisponibilidadNotFoundError, DisponibilidadDeMedicoNotFoundError } from "../errors/disponibilidadesErrors.js"

import { DisponibilidadesValidator } from "../validators/disponibilidadesValidator.js"

export class DisponibilidadesService {

    constructor({disponibilidadesRepository = DisponibilidadesRepository.instance(),
                    disponibilidadesValidator = DisponibilidadesValidator.instance()} = {}) {

        this.disponibilidadesRepository = disponibilidadesRepository

        this.disponibilidadesValidator = disponibilidadesValidator
    }

    toDTO(disponibilidad) {
        return {
            id: disponibilidad.id || disponibilidad._id,
            medicoId: disponibilidad.medicoId,
            diaSemana: disponibilidad.diaSemana,
            horaDesde: disponibilidad.horaDesde,
            horaHasta: disponibilidad.horaHasta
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
        return this.disponibilidadesValidator.superposicion(data).then(() => {
            return this.disponibilidadesRepository.crearDisponibilidad(data)}).then(nueva => {
                return this.toDTO(nueva)
            })
    }

    modificarDisponibilidad(id, data) {
        this.disponibilidadesValidator.diaDeSemana(data)

        return this.disponibilidadesRepository.modificarDisponibilidad(id, data).then(modificada => {

            if (!modificada) {throw new DisponibilidadNotFoundError(id)}

            return this.toDTO(modificada)
            })
    }

    eliminarDisponibilidad(id) {

        return this.disponibilidadesRepository.eliminarDisponibilidadSoft(id).then(eliminada => {

            if (!eliminada) {
                throw new DisponibilidadNotFoundError(id)
                }

            return this.toDTO(eliminada)
            })
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}