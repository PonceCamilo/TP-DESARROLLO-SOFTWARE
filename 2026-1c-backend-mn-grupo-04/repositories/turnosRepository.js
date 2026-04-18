const {Turno} = require("../models/turno");


class TurnosRepository {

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
                const nuevoTurno = new Turno({...data, idTurno: this.sigId++})
                this.turnos.push(nuevoTurno);
                resolve(nuevoTurno);
            })
        })
    };

    cancelarTurno(idTurno) {
        return new Promise((resolve) => {
            asincronico(() => {
                const turno = this.turnos.find(turno => turno.idTurno === idTurno)
                turno.estado = 'CANCELADO'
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

module.exports = TurnosRepository;