import {PlanesService} from "../services/planesService.js";
import {PlanesValidator} from "../validators/planesValidator.js";

export class PlanesController {

    constructor({ planesService = PlanesService.instance(),
                    planesValidator = PlanesValidator.instance() } = {} ) {
        this.planesService = planesService
        this.planesValidator = planesValidator
    }

    obtenerPlanes(req, res){
        return this.planesService.obtenerPlanes()
            .then(planes => res.status(200).json(planes))
    }

    obtenerPlanPorId(req, res){
        return this.planesService.obtenerPlanPorId(req.params.id)
            .then(plan => res.status(200).json(plan))
    }

    crearPlan(req, res){
        this.planesValidator.camposCreacion(req.body)

        return this.planesService.crearPlan(req.body)
            .then(plan => res.status(201).json(plan))
    }

    modificarPlan(req, res){
        return this.planesService.modificarPlan(req.params.id,req.body)
            .then(plan => res.status(200).json(plan))
    }

    eliminarPlan(req, res){
        return this.planesService.eliminarPlan(req.params.id)
            .then(plan => res.status(200).json(plan))
    }

    crearCobertura(req, res) {
        this.planesValidator.camposCreacionCobertura(req.body)
        this.planesValidator.nivelCoberturaValido(req.body)
        return this.planesService.crearCobertura(req.params.id, req.body)
            .then(plan => res.status(201).json(plan))
    }

    eliminarCobertura(req, res) {
        this.servicios
        return this.planesService.eliminarCobertura(req.params.id, req.params.idCobertura)
            .then(plan => res.status(200).json(plan))
    }

    modificarCobertura(req, res) {
        this.planesValidator.nivelCoberturaValido(req.body)
        return this.planesService.modificarCobertura(req.params.id, req.params.idCobertura, req.body)
            .then(plan => res.status(200).json(plan))

    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}