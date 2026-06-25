import { Router } from "express"
import { NotificacionesController } from "../controllers/notificacionesController.js"
import {authenticateUser} from "../middlewares/authenticationHandler.js";

const router = Router()
const notificacionesController = NotificacionesController.instance()

router.route('/:user')
    .get(authenticateUser,(req, res) => notificacionesController.obtenerNotificacionesNoLeidas(req, res))

router.route('/leidas/:user')
    .get(authenticateUser,(req, res) => notificacionesController.obtenerNotificacionesLeidas(req, res))

router.route('/:idNotificacion')
    .patch(authenticateUser,(req, res) => notificacionesController.marcarComoLeida(req, res))

router.route('/')
    .post(authenticateUser, (req, res) => notificacionesController.crearNotificacion(req, res))

export default router