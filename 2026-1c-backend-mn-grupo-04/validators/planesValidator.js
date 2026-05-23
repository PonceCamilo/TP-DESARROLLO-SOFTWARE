import { PlanMissingFieldsError, PlanDuplicadaError } from "../errors/planesErrors.js"
import {PlanesRepository} from "../repositories/planesRepository.js";

export class PlanesValidator {

    constructor({ planesRepository = PlanesRepository.instance() } = {} ){
        this.planesRepository = planesRepository
    }

    camposCreacion(data) {
        if (!data.nombre || !data.obraSocial)
            throw new PlanMissingFieldsError(data)
    }

    nombreUnico(data){
        if(data.nombre) {
            return this.planesRepository
                .obtenerPorObraSocialYNombre(data.obraSocial, data.nombre)
                .then(plan => {
                    if (plan) {
                        throw new PlanDuplicadaError(data.obraSocial, data.nombre)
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