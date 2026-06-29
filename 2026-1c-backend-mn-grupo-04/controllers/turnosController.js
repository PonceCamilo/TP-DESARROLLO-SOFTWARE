import { TurnosService } from "../services/turnosService.js";
import {TurnosValidator} from "../validators/turnosValidator.js";

export class TurnosController {

    constructor({ turnosService = TurnosService.instance(),
                  turnosValidator = TurnosValidator.instance()} = {} )  {
        this.turnosService = turnosService
        this.turnosValidator = turnosValidator
    }

    obtenerTurnos(req, res, next){
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 5;
        const { page: _p, limit: _l, ...query} = req.query;
        this.turnosValidator.validarFiltrosTurnos(query);

        return this.turnosService.obtenerTurnos(query, page, limit, req.usuario).then(turnos => {
            return res.status(200).json(turnos)
        }).catch(next)
    }

    obtenerTurnoPorId(req, res, next) {
        return this.turnosValidator.validarExistenciaTurno(req.params.id).then(() => {
            return this.turnosService.obtenerTurnoPorId(req.params.id);
        }).then(turno =>{
            return res.status(200).json(turno);
        }).catch(next)
    }

    crearNuevoTurno(req, res){
        this.turnosValidator.validarFechaHora(req.body.fechaHora)

        return this.turnosService.crearNuevoTurno(req.body).then(turno => {
            return res.status(201).json(turno)
        })
    }

    modificarEstadoTurno(req, res, next) {
        return this.turnosService.modificarEstadoTurno(req.params.id, req.body, req.usuario)  // req.user → req.usuario
            .then(turno => res.status(200).json(turno))
            .catch(next);
    }

    reprogramarTurno(req, res) {
        const { disponibilidadId, fecha } = req.body;
        this.turnosService.reprogramar(req.params.id, disponibilidadId, fecha)
            .then(turno => res.json(turno))
            .catch(err => res.status(400).json({ mensaje: err.message }));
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