const turnoRepo = require ("../repositories/turnosRepository");
const {EstadoTurno} = require ("../enums/estadoTurno");

const listarTurnosService = () => turnoRepo.obtenerTodos() ;

const obtenerPorIdService = (id) => {
    const turno = turnoRepo.obtenerPorId(Number(id));
    if (!turno) throw new NotFoundError('Turno no encontrado');
    return turno;
};

const crearTurnoService = (turno) => {
    // TODO: agregar funcionalidad de validar disponibilidad del médico
    return turnoRepo.crearTurnoRepository(turno);
}

const cancelarTurnoService = (id) => {
    const turno = obtenerPorIdService(id);
    //funcionalidad verificar hora
    const ahora = new Date();
    const fechaTurno = new Date(turno.fechaHora);
    const difEnSegundos = fechaTurno - ahora
    const unaHoraEnSegundos = 60 * 60
    if (difEnSegundos < unaHoraEnSegundos) {
        throw new Error ("No se pudo cancelar el turno: falta menos de 1 hora")
    }
    turno.estado = 'CANCELADO'

    return {message: "Turno cancelado con éxito", turno};
}

module.exports = { listarTurnosService, obtenerPorIdService, crearTurnoService, cancelarTurnoService };