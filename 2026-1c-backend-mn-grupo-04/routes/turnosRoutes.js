import { Router } from "express";
import { TurnosController } from "../controllers/turnosController.js";

const turnosController = TurnosController.instance()

const router = Router()

router.route('/')
    .get((req, res, next) => turnosController.obtenerTurnos(req, res, next))
    .post((req, res, next) => turnosController.crearNuevoTurno(req, res, next))
    .delete((req, res, next) => turnosController.borrarTodo(req, res, next))

router.route('/medico/:id')
    .get((req, res, next) => turnosController.obtenerTurnosPorIdMedico(req, res, next))

router.route('/muestras')
    .post((req, res, next) => turnosController.cargarMuestras(req, res, next))

router.route('/:id')
    .get((req, res, next) => turnosController.obtenerTurnoPorId(req, res, next))
    .patch((req, res, next) => turnosController.modificarEstadoTurno(req, res, next))

router.route('/:id/reservar')
    .patch((req, res, next) => turnosController.reservarTurno(req, res, next))

router.route('/disponibles')
    .get((req, res, next) => turnosController.generarTurnosParaMedico(req, res, next))

export default router