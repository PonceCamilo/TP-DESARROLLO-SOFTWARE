import { EspecialidadMissingFieldsError, PracticaMissingFieldsError, DuracionInvalidaError, CostoInvalidoError } from "../errors/serviciosErrors.js"

export class ServiciosValidator {
    camposEspecialidad(data) {
        if (!data.nombre || !data.duracion || !data.costo){
            throw new EspecialidadMissingFieldsError(data)
        }
    }

    camposPractica(data) {
        if (!data.nombre || !data.duracion || !data.costo || !data.tipo) {
            throw new PracticaMissingFieldsError(data)
        }
        if (data.duracion <= 0) throw new DuracionInvalidaError()
        if (data.costo <= 0) throw new CostoInvalidoError()
    }

    numerosValidos(data){
        if (data.duracion|| data.duracion <= 0) throw new DuracionInvalidaError()
        if (data.costo|| data.costo <= 0) throw new CostoInvalidaError()
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}