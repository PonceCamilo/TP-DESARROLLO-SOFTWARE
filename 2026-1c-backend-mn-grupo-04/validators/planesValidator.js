import { PlanMissingFieldsError, PlanDuplicadaError, CoberturaMissingFieldsError, NivelCoberturaNotFoundError } from "../errors/planesErrors.js"
import {PlanesRepository} from "../repositories/planesRepository.js";
import {ServiciosRepository} from "../repositories/serviciosRepository.js";
import {NivelDeCobertura} from "../enums/nivelDeCobertura.js";


export class PlanesValidator {

    constructor({ planesRepository = PlanesRepository.instance(),
                serviciosRepository = ServiciosRepository.instance()} = {}){
        this.planesRepository = planesRepository
        this.serviciosRepository = serviciosRepository
    }

    camposCreacion(data) {
        if (!data.nombre || !data.obraSocial)
            throw new PlanMissingFieldsError(data)
    }

    camposCreacionCobertura(data) {
        if (!data.servicioId || !data.nivelCobertura)
            throw new CoberturaMissingFieldsError(data)
    }

    nivelCoberturaValido(data){
        if(data.nivelCobertura && !Object.values(NivelDeCobertura).includes(data.nivelCobertura))
            throw new NivelCoberturaNotFoundError()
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

    coberturaIdUnico(idPlan, servicioId) {

        return this.planesRepository
            .obtenerPlanPorId(idPlan)

            .then(plan => {

                const existe = plan.coberturasServicios.some(
                    cobertura =>
                        cobertura.servicioId.toString() === servicioId.toString()
                )

                if (existe) {
                    throw new CoberturaDuplicadaError(servicioId, idPlan)
                }
            })
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}