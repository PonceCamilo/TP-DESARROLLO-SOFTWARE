import {PacientesService} from "../services/pacientesService.js";
import {PacientesValidator} from "../validators/pacientesValidator.js";

export class PacientesController {

    constructor({ pacientesService = PacientesService.instance(),
                    pacientesValidator = PacientesValidator.instance() } = {} ) {
        this.pacientesService = pacientesService
        this.pacientesValidator = pacientesValidator
    }

    obtenerPacientes(req, res){
        return this.pacientesService.obtenerPacientes(req.query)
            .then(pacientes => res.status(200).json(pacientes))
    }

    obtenerPacientePorId(req, res){
        return this.pacientesService.obtenerPacientePorId(req.params.id)
            .then(paciente => res.status(200).json(paciente))
    }

    crearPaciente(req, res){
        this.pacientesValidator.camposCreacion(req.body)

        return this.pacientesService.crearPaciente(req.body)
            .then(paciente => res.status(201).json(paciente))
    }

    modificarPaciente(req, res){
        return this.pacientesService.modificarPaciente(req.params.id,req.body)
            .then(paciente => res.status(200).json(paciente))
    }

    eliminarPaciente(req, res){
        return this.pacientesService.eliminarPaciente(req.params.id)
            .then(paciente => res.status(200).json(paciente))
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}