import { Router } from "express";
import { TurnosController } from "../controllers/turnosController.js";

const turnosController = TurnosController.instance()

const router = Router()

router.route('/')
    .get((req, res, next) => turnosController.obtenerTurnos(req, res, next))
    .post((req, res, next) => turnosController.crearTurno(req, res, next))

router.route('/:id')
    .get((req, res, next) => turnosController.obtenerTurnoPorId(req, res, next))

router.route('/:id/cancelar')
    .patch((req, res, next) => turnosController.cancelarTurno(req, res, next))

export default router