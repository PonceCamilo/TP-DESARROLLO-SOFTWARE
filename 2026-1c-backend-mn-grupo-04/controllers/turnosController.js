const service = require('../services/turnosService');

const listarTurnos = (req, res) => {
    try {
        res.json(service.listar());
    } catch (e) { res.status(500).json({ message : e.message}); } //TODO: manejar mejor el error, tal vez pasar a usar promesas
};

const obtenerTurnoId = (req, res) => {
    try {
        res.json(service.obtenerPorId(req.params.id));
    } catch (e) { res.status(500).json({ message : e.message}); }
};

const crearTurno = (req, res) => {
    try {
        res.status(201).json(service.crear(req.body));
    } catch (e) { res.status(500).json({ message : e.message}); }
};

const cancelarTurno = (req, res) => {
    try {
        res.json(service.cancelar(req.params.id));
    } catch (e) { res.status(500).json({ message : e.message}); }
};

module.exports = { listarTurnos, obtenerTurnoId, crearTurno, cancelarTurno };