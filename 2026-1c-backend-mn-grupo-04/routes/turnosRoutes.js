import { Router } from "express";
import { TurnosController } from "../controllers/turnosController.js";

const turnosController = TurnosController.instance()

const router = Router()

router.route('/')
    .get((req, res, next) => turnosController.obtenerTurnos(req, res, next))
    .post((req, res, next) => turnosController.reservarTurno(req, res, next))
    // cancelar turno

router.route('/:id')
    .get((req, res, next) => turnosController.obtenerTurnoPorId(req, res, next))
    .patch((req, res, next) => turnosController.modificarEstadoTurno(req, res, next))

export default router