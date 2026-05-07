import { DisponibilidadesRepository } from "../repositories/disponibilidadesRepository.js"
import { DisponibilidadNotFoundError, DisponibilidadDeMedicoNotFoundError } from "../errors/disponibilidadesErrors.js"
import {DisponibilidadesValidator} from "../validators/disponibilidadesValidator.js"

export class DisponibilidadesService {

    constructor({ disponibilidadesRepository = DisponibilidadesRepository.instance(),
                disponibilidadesValidator }= {} ){
        this.disponibilidadesRepository = disponibilidadesRepository
        this.disponibilidadesValidator = disponibilidadesValidator ?? new DisponibilidadesValidator({
            disponibilidadesRepository: this.disponibilidadesRepository
        })
    }

    obtenerDisponibilidades(){
        return this.disponibilidadesRepository.obtenerDisponibilidades()
    }

    obtenerDisponibilidadesPorMedicoId(medicoId){
        const id = Number(medicoId)
        return this.disponibilidadesRepository.obtenerDisponibilidadesPorMedicoId(id)
            .then(disponibilidades => {
                if (disponibilidades.length === 0) throw new DisponibilidadDeMedicoNotFoundError(id)
                return disponibilidades
            })
    }

    obtenerDisponibilidadPorId(idDisponibilidad){
        const id = Number(idDisponibilidad)
        return this.disponibilidadesRepository.obtenerDisponibilidadPorId(id)
            .then(disponibilidad => {
                if (!disponibilidad) throw new DisponibilidadNotFoundError(id)
                return disponibilidad
            })
    }

    crearDisponibilidad(data){
        return Promise.resolve()
            .then(() => {
                this.disponibilidadesValidator.diaDeSemana(data)
                this.disponibilidadesValidator.hora(data)
                return this.disponibilidadesValidator.superposicion(data)
            })
            .then(() => this.disponibilidadesRepository.crearDisponibilidad(data))
    }

    modificarDisponibilidad(id, data){
        return Promise.resolve()
            .then(() => this.disponibilidadesValidator.diaDeSemana(data))
            .then(() => this.disponibilidadesRepository.modificarDisponibilidad(Number(id), data))
            .then(modificada => {
                if (!modificada) throw new DisponibilidadNotFoundError(id)
                return modificada
            })
    }

    eliminarDisponibilidad(id){
        return this.disponibilidadesRepository.eliminarDisponibilidad(Number(id)).then(eliminada => {
            if (!eliminada) throw new DisponibilidadNotFoundError(id)
            return eliminada
        })
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}