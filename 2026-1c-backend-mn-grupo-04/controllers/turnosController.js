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

        if (req.body.idPaciente) {
            return this.turnosService.obtenerTurnos(query, page, limit, req.body.idPaciente).then(turnos => {
                return res.status(200).json(turnos)
            }).catch(next)
        }
        return this.turnosService.obtenerTurnos(query, page, limit, null).then(turnos => {
            return res.status(200).json(turnos)
        }).catch(next)
        // no llega a devolver lo siguiente
        //return this.turnosService.obtenerTurnos(req.query).then(turnos => {
        //    return res.status(200).json(turnos)
        //})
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

    reservarTurno(req, res, next) {
        this.turnosValidator.validarExistenciaTurno(req.params.id);

        // Atrapamos el ID sin importar cómo lo hayas llamado en Postman
        const pacienteRecibido = req.body.paciente || req.body.pacienteId;
        const costoRecibido = req.body.costo;

        if (!pacienteRecibido || costoRecibido === undefined) {
            return res.status(400).json({ message: "Error: Falta enviar el paciente o el costo en el body." });
        }

        const dataReserva = {
            estado: "RESERVADO",
            paciente: pacienteRecibido,
            costo: costoRecibido
        };

        // Se lo pasa al SERVICIO
        return this.turnosService.modificarEstadoTurno(req.params.id, dataReserva, req.user)
            .then(turno => res.status(200).json(turno))
            .catch(next);
    }

    modificarEstadoTurno(req, res, next) {
        this.turnosValidator.validarExistenciaTurno(req.params.id);

        return this.turnosService.modificarEstadoTurno(req.params.id, req.body, req.user)
            .then(turno => res.status(200).json(turno))
            .catch(next);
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