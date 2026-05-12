import { DisponibilidadesService } from "../services/disponibilidadesMongoService.js"
import { DisponibilidadesValidator } from "../validators/disponibilidadesValidator.js"

export class DisponibilidadesController {

    constructor({ disponibilidadesService = DisponibilidadesService.instance(),
                disponibilidadesValidator = DisponibilidadesValidator.instance()} = {} ) {
        this.disponibilidadesService = disponibilidadesService
        this.disponibilidadesValidator = disponibilidadesValidator
    }

    obtenerDisponibilidades(req, res){
        return this.disponibilidadesService.obtenerDisponibilidades()
            .then(disponibilidades => res.status(200).json(disponibilidades))
    }

    obtenerDisponibilidadesPorMedicoId(req, res){
        return this.disponibilidadesService.obtenerDisponibilidadesPorMedicoId(req.params.medicoId)
            .then(disponibilidades => res.status(200).json(disponibilidades))
    }

    obtenerDisponibilidadPorId(req, res){
        return this.disponibilidadesService.obtenerDisponibilidadPorId(req.params.id)
            .then(disponibilidad => res.status(200).json(disponibilidad))
    }

    crearDisponibilidad(req, res){
        this.disponibilidadesValidator.camposCreacion(req.body)
        this.disponibilidadesValidator.diaDeSemana(req.body)

        return this.disponibilidadesService.crearDisponibilidad(req.body)
            .then(disponibilidad => res.status(201).json(disponibilidad))
    }

    modificarDisponibilidad(req, res){
        this.disponibilidadesValidator.diaDeSemana(data)

        return this.disponibilidadesService.modificarDisponibilidad(req.params.id,req.body)
            .then(disponibilidad => res.status(200).json(disponibilidad))
    }

    eliminarDisponibilidad(req, res){
        return this.disponibilidadesService.eliminarDisponibilidad(req.params.id)
            .then(disponibilidad => res.status(200).json(disponibilidad))
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}