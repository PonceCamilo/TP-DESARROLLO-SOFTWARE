const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.send('Listado de médicos: '))
router.post('/', (req, res) => res.send('Médico creado'))

module.exports = router;