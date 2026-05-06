import { DisponibilidadMissingFieldsError, DiaSemanaNotFoundError, HorariosError } from "../errors/disponibilidadesErrors.js"
import { DiaSemana } from "../enums/diaSemana.js"

export class DisponibilidadesValidator {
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

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}