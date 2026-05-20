import { ObraSocialMissingFieldsError, ObraSocialDuplicadaError } from "../errors/obrasSocialesErrors.js"
import {ObrasSocialesRepository} from "../repositories/obrasSocialesRepository.js";

export class ObrasSocialesValidator {

    constructor({ obrasSocialesRepository = ObrasSocialesRepository.instance() } = {} ){
        this.obrasSocialesRepository = obrasSocialesRepository
    }

    camposCreacion(data) {
        if (!data.nombre)
            throw new ObraSocialMissingFieldsError(data)
    }

    nombreUnico(data){
        if(data.nombre) {
            return this.obrasSocialesRepository
                .obtenerPorNombre(data.nombre)
                .then(obraSocial => {

                    if (obraSocial) {
                        throw new ObraSocialDuplicadaError(data.nombre)
                    }
                })
        }
        return Promise.resolve()
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}