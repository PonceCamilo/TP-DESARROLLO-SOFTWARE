import {MedicosService} from "../services/medicosMongoService.js";
import {MedicosValidator} from "../validators/medicosValidator.js";

export class MedicosController {

    constructor({ medicosService = MedicosService.instance(),
                medicosValidator = MedicosValidator.instance() } = {} ) {
        this.medicosService = medicosService
        this.medicosValidator = medicosValidator
    }

    obtenerMedicos(req, res){
        return this.medicosService.obtenerMedicos()
            .then(medicos => res.status(200).json(medicos))
    }

    obtenerMedicoPorId(req, res){
        return this.medicosService.obtenerMedicoPorId(req.params.id)
            .then(medico => res.status(200).json(medico))
    }

    crearMedico(req, res){
        this.medicosValidator.camposCreacion(req.body)

        return this.medicosService.crearMedico(req.body)
            .then(medico => res.status(201).json(medico))
    }

    modificarMedico(req, res){
        return this.medicosService.modificarMedico(req.params.id,req.body)
            .then(medico => res.status(200).json(medico))
    }

    eliminarMedico(req, res){
        return this.medicosService.eliminarMedico(req.params.id)
            .then(medico => res.status(200).json(medico))
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}