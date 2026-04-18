const express = require('express')
const {instance} = require("../controllers/turnosController")

const turnosController = instance()

const router = express.Router()

router.route('/')
    .get((req, res) => turnosController.obtenerTurnos(req, res))
    .post((req, res) => turnosController.crearTurno(req, res))

router.route('/:id')
    .get((req, res) => turnosController.obtenerTurnoPorId(req, res))

router.route('/:id/cancelar')
    .patch((req, res) => turnosController.cancelarTurno(req, res))