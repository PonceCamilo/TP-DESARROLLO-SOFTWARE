import { DisponibilidadMissingFieldsError, DiaSemanaNotFoundError, HorariosError, SuperposicionDeDisponibilidadesError } from "../errors/disponibilidadesErrors.js"
import { DiaSemana } from "../enums/diaSemana.js"
import { DisponibilidadesRepository } from "../repositories/disponibilidadesMongoRepository.js"

export class DisponibilidadesValidator {

    constructor({ disponibilidadesRepository = DisponibilidadesRepository.instance() } = {} ){
        this.disponibilidadesRepository = disponibilidadesRepository
    }

    camposCreacion(data) {
        if (!data.medicoId || !data.diaSemana || !data.horaDesde || !data.horaHasta)
            throw new DisponibilidadMissingFieldsError(data)
    } //este va en el controller

    diaDeSemana(data){
        if (data.diaSemana && !Object.values(DiaSemana).includes(data.diaSemana))
            throw new DiaSemanaNotFoundError()
    } //este va en el controller

    hora(data){
        if (data.horaDesde >= data.horaHasta)
            throw new HorariosError()
    }

    seSuperponen = (nueva, existente) => {
        return nueva.diaSemana === existente.diaSemana &&
            nueva.horaDesde < existente.horaHasta &&
            nueva.horaHasta > existente.horaDesde
    }

    hayConflicto = (nueva, disponibilidades) => {
        return disponibilidades.find(existente => this.seSuperponen(nueva, existente))
    }

    superposicion(data){
        return this.disponibilidadesRepository.obtenerDisponibilidadesPorMedicoId(data.medicoId).then(disponibilidades => {
            const conflicto = this.hayConflicto(data, disponibilidades)
            if (conflicto) throw new SuperposicionDeDisponibilidadesError(conflicto)
        })
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}