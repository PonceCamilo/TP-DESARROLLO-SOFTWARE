import { DisponibilidadesRepository } from "../repositories/disponibilidadesRepository.js"
import { DisponibilidadNotFoundError, DisponibilidadDeMedicoNotFoundError, DisponibilidadMissingFieldsError, DiaSemanaNotFoundError, HorariosError } from "../errors/disponibilidadesErrors.js"
import { DiaSemana } from "../enums/diaSemana.js"

export class DisponibilidadesService {

    constructor({ disponibilidadesRepository = DisponibilidadesRepository.instance() } = {} ){
        this.disponibilidadesRepository = disponibilidadesRepository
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
        if (!data.medicoId || !data.diaSemana || !data.horaDesde || !data.horaHasta) {
            return Promise.reject(new DisponibilidadMissingFieldsError(data))
        }
        if (!Object.values(DiaSemana).includes(data.diaSemana)) {
            return Promise.reject(new DiaSemanaNotFoundError())
        }
        if (data.horaDesde >= data.horaHasta) {
            return Promise.reject(new HorariosError())
        }
        return this.disponibilidadesRepository.crearDisponibilidad(data)
    }

    modificarDisponibilidad(id, data){
        if (data.diaSemana && !Object.values(DiaSemana).includes(data.diaSemana)) {
            return Promise.reject(new DiaSemanaNotFoundError())
        }
        return this.disponibilidadesRepository.modificarDisponibilidad(Number(id), data).then(modificada => {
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