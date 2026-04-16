const service = require('../services/turnosService');

const listarTurnos = (req, res, next) => {
    try {
        res.json(service.listar());
    } catch (e) { next(e); }
};

const obtenerTurnoId = (req, res, next) => {
    try {
        res.json(service.obtener(req.params.id));
    } catch (e) { next(e); }
};

const crearTurno = (req, res, next) => {
    try {
        res.status(201).json(service.crear(req.body));
    } catch (e) { next(e); }
};

const cancelarTurno = (req, res, next) => {
    try {
        res.json(service.cancelar(req.params.id));
    } catch (e) { next(e); }
};

module.exports = { listarTurnos, obtenerTurnoId, crearTurno, cancelarTurno };