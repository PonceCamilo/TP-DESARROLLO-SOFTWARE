import { TurnosService } from "../services/turnosService.js";

const conManejoDeErrores = (handler) => (...args) => {
        return handler(...args)
            .catch (error => {
                const next = args[2]

                if (typeof next === "function") {
                    return next(error)
                }

                throw error
            })
}

export class TurnosController {
    constructor() {
        this.turnosService = TurnosService.instance()

        this.obtenerTurnos = conManejoDeErrores(this.obtenerTurnos.bind(this))
        this.obtenerTurnoPorId = conManejoDeErrores(this.obtenerTurnoPorId.bind(this))
        this.crearTurno = conManejoDeErrores(this.crearTurno.bind(this))
        this.cancelarTurno = conManejoDeErrores(this.cancelarTurno.bind(this))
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

    cancelarTurno(req, res) {
        return this.turnosService.cancelarTurno(req.params.id).then(turno => {
            return res.status(200).json(turno)
        })
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}