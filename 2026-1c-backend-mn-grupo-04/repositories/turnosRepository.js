import { Turno } from '../models/turno.js'
import {EstadoTurno} from "../enums/estadoTurno.js";

export class TurnosRepository {

    constructor(){
        this.turnos = [];
        this.sigId = 1;
    }

    obtenerTurnos(){
        return new Promise((resolve) => {
            resolve(this.turnos)
        })
    }

    obtenerTurnoPorId(idTurno){
        return new Promise((resolve) => {
            resolve(this.turnos.find(turno => turno.idTurno === idTurno))
        })
    }

    obtenerTurnosPorIdMedico(idMedico){
        return new Promise((resolve) => {
            resolve(this.turnos.filter(turno => turno.medico === idMedico))
        })
    }

    crearNuevoTurno(data){
        return new Promise((resolve) => {
            const nuevoTurno = new Turno(
                this.sigId++,
                data.medico,
                data.fechaHora,
                data.sede,
                data.especialidad,
                data.practica,
            )
            this.turnos.push(nuevoTurno);
            resolve(nuevoTurno);
        })
    }

    //reservarTurno(idTurno, paciente, costo){
    //    return new Promise((resolve) => {
    //        const turno = this.turnos.find(turno => turno.idTurno === idTurno)
    //        turno.paciente = paciente
    //        turno.estado = EstadoTurno.RESERVADO
    //        turno.historialEstados = [...turno.historialEstados, EstadoTurno.RESERVADO]
    //        turno.costo = costo
    //        resolve(turno)
    //    })
    //}

    modificarEstadoTurno(turno, cambioEstadoTurno) {
        return new Promise((resolve) => {
            const turnoACambiar = this.turnos.find(t => t.idTurno === turno.idTurno)
            turnoACambiar.estado = cambioEstadoTurno.estado
            turnoACambiar.historialEstados = [...turnoACambiar.historialEstados, cambioEstadoTurno]

            if(cambioEstadoTurno.estado !== EstadoTurno.RESERVADO){
                return resolve(turnoACambiar)
            }

            turnoACambiar.paciente = turno.paciente  //RESERVAR TURNO
            turnoACambiar.costo = turno.costo //RESERVAR TURNO

            return resolve(turnoACambiar)
        })
    }
    actualizarTurno(idTurno, camposTurnoAActualizar){}

    eliminarTurno(idTurno) {
        return new Promise((resolve) => {
            this.turnos = this.turnos.filter(turno => turno.idTurno !== idTurno);
            resolve(this.turnos);
        });
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}