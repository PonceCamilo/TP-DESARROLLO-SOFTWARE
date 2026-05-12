import { Router } from "express"
import { NotificacionesController } from "../controllers/notificacionesController.js"

const router = Router()
const notificacionesController = NotificacionesController.instance()

router.route('/:user')
    .get((req, res) => notificacionesController.obtenerNotificacionesNoLeidas(req, res))

router.route('/leidas/:user')
    .get((req, res) => notificacionesController.obtenerNotificacionesLeidas(req, res))

router.route('/:idNotificacion')
    .patch((req, res) => notificacionesController.marcarComoLeida(req, res))


export default router