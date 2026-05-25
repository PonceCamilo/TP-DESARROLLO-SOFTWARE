import {PlanesRepository} from "../repositories/planesRepository.js";
import { PlanCoberturaNotFoundError, PlanNotFoundError} from "../errors/planesErrors.js";
import {PlanesValidator} from "../validators/planesValidator.js";
import {ServiciosValidator} from "../validators/serviciosValidator.js";

export class PlanesService {
    constructor({planesRepository = PlanesRepository.instance(),
                planesValidator = PlanesValidator.instance(),
                serviciosValidator = ServiciosValidator.instance()} = {}) {
        this.planesRepository = planesRepository;
        this.planesValidator = planesValidator
        this.serviciosValidator = serviciosValidator
    }

    toDTO(plan) {
        return {id: plan.id || plan._id,
            nombre: plan.nombre,
            obraSocial: plan.obraSocial,
            coberturasServicios: plan.coberturasServicios,
        }
    }

    obtenerPlanes(){
        return this.planesRepository.obtenerPlanes().then(planes => {

            return planes.map(plan => this.toDTO(plan))
        })
    }

    obtenerPlanPorId(id) {
        return this.planesRepository.obtenerPlanPorId(id)
            .then(plan => {
                if (!plan) {throw new PlanNotFoundError(id)}
                return this.toDTO(plan);
            });
    }

    crearPlan(data){
        return this.planesValidator.nombreUnico(data).then(() => {
            return this.planesRepository.crearPlan(data)
        }).then(nuevo => {
            return this.toDTO(nuevo)
        })
    }

    modificarPlan(id, data){
        return this.planesValidator.nombreUnico(data).then(() => {
            return this.planesRepository.modificarPlan(id, data)
        }).then(modificado => {
            if (!modificado) {throw new PlanNotFoundError(id)}
            return this.toDTO(modificado)
        })
    }

    eliminarPlan(id){
        return this.planesRepository.eliminarPlanSoft(id).then(eliminado => {
            if (!eliminado) {throw new PlanNotFoundError(id)
            }
            return this.toDTO(eliminado)
        })
    }

    crearCobertura(idPlan, data) {
        return this.planesValidator.coberturaIdUnico(idPlan, data.servicioId)
            .then(() => this.planesRepository.crearCobertura(idPlan, data))
            .then(modificado => {
                if (!modificado) throw new PlanNotFoundError(idPlan)
                return this.toDTO(modificado)
            })
    }

    eliminarCobertura(idPlan, idCobertura) {
        return this.serviciosValidator.practicaExistente(idCobertura)
            .then(() => this.planesRepository.eliminarCobertura(idPlan, idCobertura))
            .then(modificado => {
                if (!modificado) {
                    throw new PlanCoberturaNotFoundError(idPlan, idCobertura)
                }
                return this.toDTO(modificado)
            })
    }

    modificarCobertura(idPlan, idCobertura, data) {

        return this.planesRepository
            .modificarCobertura(idPlan, idCobertura, data)

            .then(modificado => {
                if (!modificado) {
                    throw new PlanCoberturaNotFoundError(idPlan, idCobertura)
                }
                return this.toDTO(modificado)
            })
    }


    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}