const {TurnoNotFoundError} = require("../errors/turnoErrors");
const {instance} = require("../repositories/turnosRepository")

class TurnosService{

    constructor({ turnosRepository = instance() } = {} ){
        this.turnosRepository = turnosRepository
    }

    obtenerTurnos() {
        return this.turnosRepository.obtenerTurnos()
    }

    obtenerTurnoPorId(idTurno) {
        const turno = this.turnosRepository.obtenerTurnoPorId(Number(idTurno))
        if (!turno) throw new TurnoNotFoundError()
        return turno
    };

    crearTurno(data) {
        return this.turnosRepository.obtenerTurnos().then(turnos => {
            const conflicto = turnos.find(t =>
                t.medico.idMedico === data.medico.idMedico &&
                t.fechaHora === data.fechaHora
            )

            if (conflicto) {
                throw new Error(`El médico no tiene disponibilidad en esa fecha y hora.`)
            }

            return this.turnosRepository.crearTurno(data)
        })
    }

    cancelarTurno(idTurno) {
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then((turno) => {
            if (!turno) {
                throw new TurnoNotFoundError()
            }

            const ahora = new Date();
            const unaHoraEnMs = 60 * 60 * 1000

            if (turno.fechaHora - ahora > unaHoraEnMs) {
                throw new Error('No se puede cancelar un turno con mas de una hora de anticipación');
            }

            return this.turnosRepository.cancelarTurno(idTurno)
        });
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}

module.exports = TurnosService