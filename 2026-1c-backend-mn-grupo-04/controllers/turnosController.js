import { TurnosService } from "../services/turnosService.js";
import {TurnosValidator} from "../validators/turnosValidator.js";

export class TurnosController {

    constructor({ turnosService = TurnosService.instance(),
                  turnosValidator = TurnosValidator.instance()} = {} )  {
        this.turnosService = turnosService
        this.turnosValidator = turnosValidator
    }

    obtenerTurnos(req, res){
        const { page, limit, ...query} = req.query;

        return this.turnosService.obtenerTurnos(query, page, limit).then(turnos => {
            return res.status(200).json(turnos)
        })

        return this.turnosService.obtenerTurnos(req.query).then(turnos => {
            return res.status(200).json(turnos)
        })
    }

    obtenerTurnoPorId(req, res) {
        this.turnosValidator.validarExistenciaTurno(req.params.id)

        return this.turnosService.obtenerTurnoPorId(req.params.id).then(turno => {

            return res.status(200).json(turno)
        })
    }

    // generarTurnosParaMedico(req, res) {
    //     return this.turnosService.generarTurnosParaMedico(req.body.servicio, req.body.medico).then(slots => { //se podría pasar a req.query
    //         return res.status(200).json(slots)
    //     })
    // }

    crearNuevoTurno(req, res){
        this.turnosValidator.validarFechaHora(req.body.fechaHora)

        return this.turnosService.crearNuevoTurno(req.body).then(turno => {
            return res.status(201).json(turno)
        })
    }

    reservarTurno(req, res) {
        this.turnosValidator.validarExistenciaTurno(req.params.id)

        return this.turnosService.reservarTurno(req.params.id, req.body.paciente, req.body.costo).then(turno => {
            return res.status(200).json(turno)
        })
    }

    modificarEstadoTurno(req, res) {

        this.turnosValidator.validarExistenciaEstadoTurno(req.body.estado)
        this.turnosValidator.validarExistenciaTurno(req.params.id)

        const usuarioLogueado = req.user || (process.env.NODE_ENV === 'test' ? req.body.usuario : null);

        // Mini validación por seguridad
        if (!usuarioLogueado) {
            return res.status(401).json({ error: "Usuario no autenticado o no proporcionado" });
        }


        return this.turnosService.modificarEstadoTurno(req.params.id, req.body,usuarioLogueado).then(turno => {
            return res.status(200).json(turno)
        })
    }

    obtenerTurnosPorIdMedico(req, res) {
        return this.turnosService.obtenerTurnosPorIdMedico(req.params.id).then(turnos => {
            return res.status(200).json(turnos)
        })
    }

    cargarMuestras(req, res) {
        const turnos = req.body  // array
        return Promise.all(
            turnos.map(turno => this.turnosService.crearNuevoTurno(turno))
        ).then(resultado => res.status(201).json(resultado))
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