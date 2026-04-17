const turnoRepo = require ("../repositories/turnosRepository");
const {EstadoTurno} = require ("../enums/estadoTurno");

const listarTurnos = () => turnoRepo.obtenerTodos() ;

const obtenerPorId = (id) => {
    const turno = turnoRepo.obtenerPorId(Number(id));
    if (!turno) throw new NotFoundError('Turno no encontrado');
    return turno;
};

const crearTurnoService = (turno) => {
    // TODO: agregar funcionalidad de validar disponibilidad del médico
    return turnoRepo.crearTurno(turno);
}

const cancelarTurno = (id) => {
    const turno = obtenerPorId(id);
    //funcionalidad verificar hora
    const ahora = new Date();
    const fechaTurno = new Date(turno.fechaHora);
    const difEnSegundos = fechaHora - ahora
    const unaHoraEnSegundos = 60 * 60
    if (difEnSegundos > unaHoraEnSegundos) {
        throw new Error ("No se pudo cancelar el turno: falta menos de 1 hora")
    }
    turno.estado = 'CANCELADO'

    return {message: "Turno cancelado con éxito", turno};
}

module.exports = { listarTurnos, obtenerPorId, crearTurnoService, cancelarTurno };