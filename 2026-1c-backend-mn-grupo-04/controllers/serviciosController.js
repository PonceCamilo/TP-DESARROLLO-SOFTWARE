import { ServiciosService } from "../services/serviciosService.js"
import { ServiciosValidator } from "../validators/serviciosValidator.js"

export class ServiciosController {

    constructor({ serviciosService = ServiciosService.instance(),
                    serviciosValidator = ServiciosValidator.instance() } = {}) {
        this.serviciosService = serviciosService
        this.serviciosValidator = serviciosValidator
    }

    crearEspecialidad(req, res) {
        this.serviciosValidator.camposEspecialidad(req.body)
        return this.serviciosService.crearEspecialidad(req.body)
            .then(medico => res.status(201).json(medico))
    }

    crearPractica(req, res) {
        this.serviciosValidator.camposPractica(req.body)
        return this.serviciosService.crearPractica(req.body)
            .then(practica => res.status(201).json(practica))
    }

    obtenerEspecialidades(req,res) {
        return this.serviciosService.obtenerEspecialidades()
            .then(especialidades => res.status(200).json(especialidades))
    }

    obtenerPracticas(req,res) {
        return this.serviciosService.obtenerPracticas()
            .then(practicas => res.status(200).json(practicas))
    }

    agregarEspecialidad(req, res){
        return this.serviciosService.agregarEspecialidad(req.params.idMedico, req.body)
            .then(medico => res.status(201).json(medico))
    }

    agregarPractica(req, res){
        return this.serviciosService.agregarPractica(req.params.idMedico, req.body)
            .then(medico => res.status(201).json(medico))
    }

    modificarEspecialidad(req, res) {
        this.serviciosValidator.numerosValidos(req.body)
        return this.serviciosService.modificarEspecialidad(req.params.idEspecialidad, req.body)
            .then(especialidad => res.status(200).json(especialidad))
    }

    modificarPractica(req, res) {
        this.serviciosValidator.numerosValidos(req.body)
        return this.serviciosService.modificarPractica(req.params.idPractica, req.body)
            .then(practica => res.status(200).json(practica))
    }

    eliminarEspecialidad(req, res) {
        return this.serviciosService.eliminarEspecialidad(req.params.idEspecialidad)
            .then(especialidad => res.status(200).json(especialidad))
    }

    eliminarPractica(req, res) {
        return this.serviciosService.eliminarPractica(req.params.idPractica)
            .then(practica => res.status(200).json(practica))
    }

    eliminarEspecialidadDeMedico(req, res) {
        return this.serviciosService.eliminarEspecialidadDeMedico(req.params.idMedico, req.body.idEspecialidad)
            .then(especialidad => res.status(200).json(especialidad))
    }

    eliminarPracticaDeMedico(req, res) {
        return this.serviciosService.eliminarPracticaDeMedico(req.params.idMedico, req.body.idPractica)
            .then(practica => res.status(200).json(practica))
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}