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

    obtenerTurnosPorIdMedico(req, res) {
        return this.turnosService.obtenerTurnosPorIdMedico(req.params.id).then(turnos => {
            return res.status(200).json(turnos)
        })
    }

    generarTurnosParaMedico(req, res) {
        return this.turnosService.generarTurnosParaMedico(
            req.body.medico.especialidad || req.body.medico.practica,
            req.body.medico,
            req.body.medico.diasAVerDisponibilidades
        ).then(slots => {
            return res.status(200).json(slots)
        })
    }

    cargarMuestras(req, res) {
        const turnos = req.body  // array
        return Promise.all(
            turnos.map(turno => this.turnosService.crearNuevoTurno(turno))
        ).then(resultado => res.status(201).json(resultado))
    }

    crearNuevoTurno(req, res){
        this.turnosValidator.validarFechaHora(req.body.fechaHora)

        return this.turnosService.crearNuevoTurno(req.body).then(turno => {
            return res.status(201).json(turno)
        })
    }

    reservarTurno(req, res) {
        return this.turnosService.reservarTurno(req.params.id, req.body.paciente, req.body.costo).then(turno => {
            return res.status(200).json(turno)
        })
    }

    modificarEstadoTurno(req, res) {
        this.turnosValidator.validarExistenciaEstadoTurno(req.body.turno.estado)

        return this.turnosService.modificarEstadoTurno(req.params.id, req.body).then(turno => {
            return res.status(200).json(turno)
        })
    }

    borrarTodo(req, res) {
        return this.turnosService.borrarTodo().then(() => {
            return res.status(204).send()
        })
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}