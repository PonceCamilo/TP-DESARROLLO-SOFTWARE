const { turno } = require('../models/Turno');

let turnos = [];
let nextId = 1;

const obtenerTodos = () => turnos;

const obtenerPorId = (idTurno) => turnos.find(turno => turno.idTurno === idTurno);

const obtenerPorMedicoId = (idMedico) => turnos.filter(turno => turno.medico.idMedico === idMedico);

const crearTurno = (data) => {
    const nuevo = turno({ ...data, idTurno: nextId++ });
    turnos.push(nuevo);
    return nuevo.idTurno;
};

module.exports = { obtenerTodos, obtenerPorId, obtenerPorMedicoId, crearTurno };