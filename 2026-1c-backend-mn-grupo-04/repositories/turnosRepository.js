import { Turno } from '../models/turno.js'

export class TurnosRepository {

    constructor() {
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

    reservarTurno (data) {
        return new Promise((resolve) => {
            const nuevoTurno = new Turno(
                this.sigId++,
                data.medico,
                data.paciente,
                data.fechaHora,
                data.sede,
                data.practica,
                data.estado,
                data.historialEstados,
                data.costo
            )
            this.turnos.push(nuevoTurno);
            resolve(nuevoTurno);
        })
    }

    modificarEstadoTurno(idTurno, estado, cambioEstadoTurno) {
        return new Promise((resolve) => {
            const turno = this.turnos.find(turno => turno.idTurno === idTurno)
            turno.estado = estado
            turno.historialEstados = [...turno.historialEstados, cambioEstadoTurno]
            resolve(turno)
        })
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}