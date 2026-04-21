import { TurnosService } from "../services/turnosService.js";

const conManejoDeErrores = (handler) => async (...args) => {
    try {
        return await handler(...args)
    } catch (error) {
        const next = args[2]

        if (typeof next === "function") {
            return next(error)
        }

        throw error
    }
}

export class TurnosController {
    constructor() {
        this.turnosService = TurnosService.instance()

        this.obtenerTurnos = conManejoDeErrores(this.obtenerTurnos.bind(this))
        this.obtenerTurnoPorId = conManejoDeErrores(this.obtenerTurnoPorId.bind(this))
        this.crearTurno = conManejoDeErrores(this.crearTurno.bind(this))
        this.cancelarTurno = conManejoDeErrores(this.cancelarTurno.bind(this))
    }

    async obtenerTurnos(_req, res){
        const turnos = await this.turnosService.obtenerTurnos()
        return res.status(200).json(turnos)
    }

    async obtenerTurnoPorId(req, res) {
        const turno = await this.turnosService.obtenerTurnoPorId(req.params.id)
        return res.status(200).json(turno)
    }

    async crearTurno(req, res) {
        const turno = await this.turnosService.crearTurno(req.body)
        return res.status(201).json(turno)
    }

    async cancelarTurno(req, res) {
        const turno = await this.turnosService.cancelarTurno(req.params.id)
        return res.status(200).json(turno)
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}