const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/turnosController');

router.get('/', ctrl.listarTurnos);                 // GET  /turnos
router.get('/:id', ctrl.obtenerTurnoId);             // GET  /turnos/:id
router.post('/', ctrl.crearTurno);                 // POST /turnos  ← valida disponibilidad
router.patch('/:id/cancelar', ctrl.cancelarTurno); // PATCH /turnos/:id/cancelar ← regla 1 hora

module.exports = router;