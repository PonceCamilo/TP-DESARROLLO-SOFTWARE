import { EspecialidadMissingFieldsError, PracticaMissingFieldsError, DuracionInvalidaError, CostoInvalidoError, PracticaNotFoundError } from "../errors/serviciosErrors.js"
import { ServiciosRepository } from "../repositories/serviciosRepository.js";

export class ServiciosValidator {

    constructor({ serviciosRepository = ServiciosRepository.instance() } = {} ){
        this.serviciosRepository = serviciosRepository
    }

    camposEspecialidad(data) {
        if (!data.nombre){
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
        if (data.duracion && data.duracion <= 0) throw new DuracionInvalidaError()
        if (data.costo && data.costo <= 0) throw new CostoInvalidoError()
    }

    practicaExistente(id){
        return this.serviciosRepository.obtenerPorId(id)
            .then(practica => {
                if(!practica) throw new PracticaNotFoundError(id)
            })
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}