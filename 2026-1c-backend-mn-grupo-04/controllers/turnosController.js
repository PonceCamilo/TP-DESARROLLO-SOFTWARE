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
        this.turnosValidator.validarExistenciaTurno(req.params.id)

        return this.turnosService.obtenerTurnoPorId(req.params.id).then(turno => {

            return res.status(200).json(turno)
        })
    }

    generarTurnosParaMedico(req, res) {
        return this.turnosService.generarTurnosParaMedico(req.body.servicio, req.body.medico).then(slots => {
            return res.status(200).json(slots)
        })
    }

    crearNuevoTurno(req, res){
        this.turnosValidator.validarFechaHora(req.body.fechaHora)

        return this.turnosService.crearNuevoTurno(req.body).then(turno => {
            return res.status(201).json(turno)
        })
    }

    modificarEstadoTurno(req, res) {
        this.turnosValidator.validarExistenciaEstadoTurno(req.body.estado)
        this.turnosValidator.validarExistenciaTurno(req.params.id)


        return this.turnosService.modificarEstadoTurno(req.params.id, req.body).then(turno => {
            return res.status(200).json(turno)
        })
    }

    /*
    *
    La agenda crea los turnos y el servidor cuando le piden los turnos para poder reservarlos
    devuelve los turnos que creo la agenda que estan es estado Disponible
    Implica modificacionDeEstado, o sea reservar estado

    Tenemos muchos casos donde modificamos el estado del turno y se nos hace raro
    o se nos complica meterlo todo en una funcion modificarEstadoTurno, por la cantidad
    de valores o campos diferentes en cada acción que modifica el estado del turno
    No sabemos como encararlo o si hacer una funcion que decida que otra funcion invocar

    cancelar -> delete (sea un delete que borra ese turno y actuliza la dispo del medico)
    reservar -> patch (cambia el estado (RESERVADO), y agrega paciente y costo)
    reagendar -> patch (cambia fechaHora, confirmado -> Reservado -> notifca a la otra parte -> confirmar)
    confirmar -> patch (cambia el estado(CONFIMADO) y notifica al paciente)
    *
    *
    * */

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}