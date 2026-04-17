import turnoRepo from "../repositories/turnosRepository";

const DIA_MAP = ['LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO', 'DOMINGO'];

const listar = () => turnoRepo.getAll();

const obtenerPorId = (id) => {
    const turno = turnoRepo.obtenerPorId(Number(id));
    if (!turno) throw new NotFoundError('Turno no encontrado');
    return turno;
};

const crear = (turno) => {
    return turnoRepo.crearTurno(turno);
}

module.exports = { listar, obtenerPorId, crear };