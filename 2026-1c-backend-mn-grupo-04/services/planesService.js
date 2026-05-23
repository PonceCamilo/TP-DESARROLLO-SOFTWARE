import {PlanesRepository} from "../repositories/planesRepository.js";
import {PlanNotFoundError} from "../errors/planesErrors.js";
import {PlanesValidator} from "../validators/planesValidator.js";

export class PlanesService {
    constructor({planesRepository = PlanesRepository.instance(),
                planesValidator = PlanesValidator.instance()} = {}) {
        this.planesRepository = planesRepository;
        this.planesValidator = planesValidator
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


    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}