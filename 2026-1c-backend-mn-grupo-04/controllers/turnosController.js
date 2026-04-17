const service = require('../services/turnosService');

const listarTurnosController = (req, res) => {
    try {
        res.json(service.listarTurnosService());
    } catch (e) { res.status(500).json({ message : e.message}); } //TODO: manejar mejor el error, tal vez pasar a usar promesas
};

const obtenerTurnoIdController = (req, res) => {
    try {
        res.json(service.obtenerPorId(req.params.id));
    } catch (e) { res.status(500).json({ message : e.message}); }
};

const crearTurnoController = (req, res) => {
    try {
        res.status(201).json(service.crearTurnoService(req.body));
    } catch (e) { res.status(500).json({ message : e.message}); }
};

const cancelarTurnoController = (req, res) => {
    try {
        res.json(service.cancelarTurnoService(req.params.id));
    } catch (e) { res.status(500).json({ message : e.message}); }
};

module.exports = { listarTurnosController, obtenerTurnoIdController, crearTurnoController, cancelarTurnoController };