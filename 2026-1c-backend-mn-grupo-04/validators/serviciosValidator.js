import { EspecialidadMissingFieldsError, PracticaMissingFieldsError, DuracionInvalidaError, CostoInvalidoError, PracticaNotFoundError, EspecialidadNotFoundError } from "../errors/serviciosErrors.js"
import { PracticasRepository } from "../repositories/practicasRepository.js";
import { EspecialidadesRepository } from "../repositories/especialidadesRepository.js";

export class ServiciosValidator {

    constructor({ practicasRepository = PracticasRepository.instance(),
                    especialidadesRepository = EspecialidadesRepository.instance()} = {} ){
        this.practicasRepository = practicasRepository
        this.especialidadesRepository = especialidadesRepository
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

    especialidadExistente(id){
        return this.especialidadesRepository.obtenerPorId(id)
            .then(especialidad => {
                if(!especialidad) throw new EspecialidadNotFoundError(id)
            })
    }

    practicaExistente(id){
        return this.practicasRepository.obtenerPorId(id)
            .then(practica => {
                if(!practica) throw new PracticaNotFoundError(id)
            })
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}