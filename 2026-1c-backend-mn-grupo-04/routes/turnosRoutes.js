import { Router } from "express";
import { TurnosController } from "../controllers/turnosController.js";

const turnosController = TurnosController.instance()

const router = Router()

router.route('/')
    .get((req, res) => turnosController.obtenerTurnos(req, res))
    .post((req, res) => turnosController.crearTurno(req, res))

router.route('/:id')
    .get((req, res) => turnosController.obtenerTurnoPorId(req, res))

router.route('/:id/cancelar')
    .patch((req, res) => turnosController.cancelarTurno(req, res))

export default router