import { TurnosService } from "../services/turnosService.js";

export class TurnosController {
    constructor() {
        this.turnosService = TurnosService.instance()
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

    crearTurno(req, res) {
        return this.turnosService.crearTurno(req.body).then(turno => {
            return res.status(201).json(turno)
        })
    }

    modificarEstadoTurno(req, res) {
        return this.turnosService.modificarEstadoTurno(req.params.id, req.body?.estado).then(turno => {
            return res.status(200).json(turno)
        })
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}