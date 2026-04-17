const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.send('Listado de pacientes: '))
router.post('/', (req, res) => res.send('Paciente creado'))
router.delete;
module.exports = router;