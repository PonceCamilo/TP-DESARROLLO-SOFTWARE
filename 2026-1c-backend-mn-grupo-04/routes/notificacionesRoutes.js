import { Router } from "express"
import { NotificacionesController } from "../controllers/notificacionesController.js"
import {authenticateUser} from "../middlewares/authenticationHandler.js";

const router = Router()
const notificacionesController = NotificacionesController.instance()

/**
 * @swagger
 * tags:
 * - name: Notificaciones
 * description: Gestión de notificaciones de usuarios
 */

/**
 * @swagger
 * /notificaciones/{user}:
 *   get:
 *     summary: Obtiene las notificaciones no leídas de un usuario
 *     tags:
 *       - Notificaciones
 *     parameters:
 *       - in: path
 *         name: user
 *         required: true
 *         schema:
 *           type: string
 *         description: Nombre de usuario
 *         example: "drhouse"
 *     responses:
 *       200:
 *         description: Lista de notificaciones no leídas obtenida con éxito.
 *       404:
 *         description: Usuario no encontrado.
 */

router.route('/:user')
    .get(/*authenticateUser,*/(req, res) => notificacionesController.obtenerNotificacionesNoLeidas(req, res))

/**
 * @swagger
 * /notificaciones/leidas/{user}:
 *   get:
 *     summary: Obtiene las notificaciones leídas de un usuario
 *     tags:
 *       - Notificaciones
 *     parameters:
 *       - in: path
 *         name: user
 *         required: true
 *         schema:
 *           type: string
 *         description: Nombre de usuario
 *         example: "drhouse"
 *     responses:
 *       200:
 *         description: Lista de notificaciones leídas obtenida con éxito.
 *       404:
 *         description: Usuario no encontrado.
 */

router.route('/leidas/:user')
    .get(/*authenticateUser,*/(req, res) => notificacionesController.obtenerNotificacionesLeidas(req, res))

/**
 * @swagger
 * /notificaciones/{idNotificacion}:
 *   patch:
 *     summary: Marca una notificación como leída
 *     tags:
 *       - Notificaciones
 *     parameters:
 *       - in: path
 *         name: idNotificacion
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la notificación a marcar como leída
 *         example: "645a1b..."
 *     responses:
 *       200:
 *         description: Notificación marcada como leída correctamente.
 *       404:
 *         description: Notificación no encontrada.
 */

router.route('/:idNotificacion')
    .patch(/*authenticateUser,*/(req, res) => notificacionesController.marcarComoLeida(req, res))


export default router