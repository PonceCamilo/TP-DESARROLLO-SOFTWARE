import { TurnosService } from "../services/turnosService.js";
import {TurnosValidator} from "../validators/turnosValidator.js";

export class TurnosController {

    constructor({ turnosService = TurnosService.instance(),
                  turnosValidator = TurnosValidator.instance()} = {} )  {
        this.turnosService = turnosService
        this.turnosValidator = turnosValidator
    }

    obtenerTurnos(_req, res){
        return this.turnosService.obtenerTurnos().then(turnos => {
            return res.status(200).json(turnos)
        })
    }

    obtenerTurnoPorId(req, res) {
        return this.turnosService.obtenerTurnoPorId(req.params.id).then(turno => {
            return res.status(200).json(turno)
        })
    }

    reservarTurno(req, res) {
        this.turnosValidator.validarDisponibilidadTurno(req.body.estado)
        this.turnosValidator.validarFechaHora(req.body.fechaHora)
        this.turnosValidator.validarTurno(req.body)


        return this.turnosService.reservarTurno(req.body).then(turno => {
            return res.status(201).json(turno)
        })
    }

    modificarEstadoTurno(req, res) {
        this.turnosValidator.existenciaEstadoTurno(req.body.estado)

        return this.turnosService.modificarEstadoTurno(req.params.id, req.body).then(turno => {
            return res.status(200).json(turno)
        })
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}