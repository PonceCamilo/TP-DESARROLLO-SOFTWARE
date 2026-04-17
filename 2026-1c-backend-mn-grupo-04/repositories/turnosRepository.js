const { turno } = require('../models/Turno');
const {Turno} = require("../models/turno");

let turnos = [];
let sgtId = 1;

const obtenerTodosRepository = () => turnos;
const obtenerPorIdRepository = (idTurno) => turnos.find(turno => turno.idTurno === idTurno);
const crearTurnoRepository = (data) =>{
    const turno = new Turno(data);
    const nuevo = {...data, idTurno: sgtId++};
    turnos.push(nuevo);
    return turno.idTurno;
}
const obtenerPorMedicoIdRepository = (idMedico) => turnos.filter(turno => turno.medico.idMedico === idMedico);


module.exports = { obtenerTodosRepository, obtenerPorIdRepository, obtenerPorMedicoIdRepository, crearTurnoRepository };