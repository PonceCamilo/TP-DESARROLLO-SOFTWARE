import { Router } from "express";
import { TurnosController } from "../controllers/turnosController.js";
import {authenticateUser} from "../middlewares/authenticationHandler.js";

const turnosController = TurnosController.instance();
const router = Router();

router.route('/')
    .get(authenticateUser,(req, res, next) => turnosController.obtenerTurnos(req, res, next))
    .post(authenticateUser,(req, res, next) => turnosController.crearNuevoTurno(req, res, next))
    .delete(authenticateUser,(req, res, next) => turnosController.borrarTodo(req, res, next))

router.route('/muestras')
    .post(authenticateUser,(req, res, next) => turnosController.cargarMuestras(req, res, next))

router.route('/:id')
    .get(authenticateUser,(req, res, next) => turnosController.obtenerTurnoPorId(req, res, next))
    .patch(authenticateUser,(req, res, next) => turnosController.modificarEstadoTurno(req, res, next));

//router.route('/disponibles')
//    .get((req, res, next) => turnosController.generarTurnosParaMedico(req, res, next)); //parece configurado para POST

export default router;