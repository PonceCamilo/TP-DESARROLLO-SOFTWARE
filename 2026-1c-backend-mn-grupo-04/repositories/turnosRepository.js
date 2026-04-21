import { EstadoTurno } from '../enums/estadoTurno.js'
import { Turno } from '../models/turno.js'


export class TurnosRepository {

    constructor() {
        this.turnos = [];
        this.sigId = 1;
    }

    obtenerTurnos(){
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.turnos)
            })
        })
    }

    obtenerTurnoPorId(idTurno){
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.turnos.find(turno => turno.idTurno === idTurno))
            })
        })
    }

    crearTurno (data) {
        return new Promise((resolve) => {
            asincronico(() => {
                const nuevoTurno = new Turno(
                    this.sigId++,
                    data.medico,
                    data.paciente,
                    data.fecha,
                    data.hora,
                    data.sede,
                    data.practica,
                    data.estado,
                    data.historialEstados,
                    data.costo
                )
                this.turnos.push(nuevoTurno);
                resolve(nuevoTurno);
            })
        })
    };

    cancelarTurno(idTurno) {
        return new Promise((resolve) => {
            asincronico(() => {
                const turno = this.turnos.find(turno => turno.idTurno === idTurno)
                turno.estado = EstadoTurno.CANCELADO
                turno.historialEstados = [...turno.historialEstados, EstadoTurno.CANCELADO]
                resolve(turno)
            })
        })
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

function asincronico(callback) {
    setTimeout(callback, 300);
}
