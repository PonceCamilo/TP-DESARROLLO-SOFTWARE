import { PacienteMissingFieldsError, DniInvalidoError, PlanNoValidoError, DniDuplicadoError } from "../errors/pacientesErrors.js"
import {PacientesRepository} from "../repositories/pacientesRepository.js";
import {PlanesRepository} from "../repositories/planesRepository.js";

export class PacientesValidator {

    constructor({ pacientesRepository = PacientesRepository.instance(),
                planesRepository = PlanesRepository.instance() } = {} ){
        this.pacientesRepository = pacientesRepository
        this.planesRepository = planesRepository
    }

    camposCreacion(data) {
        if (!data.nombre || !data.usuario || !data.dni)
            throw new PacienteMissingFieldsError(data)
    }

    dniValido(data){
        if(data.dni){
            const dni = String(data.dni)

            if (!/^\d{8}$/.test(dni)) {
                throw new DniInvalidoError()
            }
        }
    }

    dniUnico(data){
        if(data.dni){
            return this.pacientesRepository
                .obtenerPorDni(data.dni)
                .then(paciente => {
                    if (paciente) {
                        throw new DniDuplicadoError(data.dni)
                    }
                })
        }
        return Promise.resolve()
    }

    planValido(data){
        if(data.plan){
            return this.planesRepository
                .obtenerPlanPorId(data.plan)
            .then(plan => {
                if (!plan) {
                    throw new PlanNoValidoError(data.plan)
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