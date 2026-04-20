import { TurnosService } from "../services/turnosService.js";

export class TurnosController {
    constructor({ turnosService = TurnosService.instance() } = {} ) {
        this.turnosService = turnosService
    }

    obtenerTurnos(req, res){
        return this.turnosService
            .obtenerTurnos()
            .then(turnos => res.status(200).json(turnos));
    }

    obtenerTurnoPorId(req, res) {
        return this.turnosService
            .obtenerTurnoPorId(req.params.code)
            .then(turno => res.status(200).json(turno));
    }

    crearTurno(req, res) {
        return this.turnosService
            .crearTurno(req.body)
            .then(turno => res.status(201).json(turno));
    }

    cancelarTurno(req, res) {
        return this.turnosService
            .cancelarTurno(req.params.code)
            .then(turno => res.status(200).json(turno));
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

module.exports = TurnosController