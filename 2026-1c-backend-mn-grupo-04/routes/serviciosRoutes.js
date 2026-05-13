import { Router } from "express"
import { ServiciosController } from "../controllers/serviciosController.js"
import {authenticateUser} from "../middlewares/authenticationHandler.js";

const router = Router({ mergeParams: true })  // para acceder a :id del padre
const serviciosController = ServiciosController.instance()

/**
 * @swagger
 * /servicios/especialidad:
 *     post:
 *       summary: Crea una nueva especialidad
 *       tags:
 *         - Servicios
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 nombre:
 *                   type: string
 *                   example: "Cardiología"
 *       responses:
 *         201:
 *           description: Especialidad creada con éxito.
 */
router.route('/especialidad')
    .post(/*authenticateUser,*/(req, res) => serviciosController.crearEspecialidad(req, res))

/**
 * @swagger
 * /servicios/practica:
 *     post:
 *       summary: Crea una nueva práctica médica
 *       tags:
 *         - Servicios
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 nombre:
 *                   type: string
 *                   example: "Electrocardiograma"
 *                 duracion:
 *                   type: integer
 *                   description: Duración en minutos
 *                   example: 30
 *       responses:
 *         201:
 *           description: Práctica creada con éxito.
 */
router.route('/practica')
    .post(/*authenticateUser,*/(req, res) => serviciosController.crearPractica(req, res))

/**
 * @swagger
 * /servicios/especialidad/{idEspecialidad}:
 *     patch:
 *       summary: Modifica una especialidad existente
 *       tags:
 *         - Servicios
 *       parameters:
 *         - in: path
 *           name: idEspecialidad
 *           required: true
 *           schema:
 *             type: string
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 nombre:
 *                   type: string
 *       responses:
 *         200:
 *           description: Especialidad actualizada correctamente.
 *     delete:
 *       summary: Elimina una especialidad
 *       tags:
 *         - Servicios
 *       parameters:
 *         - in: path
 *           name: idEspecialidad
 *           required: true
 *           schema:
 *             type: string
 *       responses:
 *         200:
 *           description: Especialidad eliminada con éxito.
 */
router.route('/especialidad/:idEspecialidad')
    .patch(/*authenticateUser,*/(req, res) => serviciosController.modificarEspecialidad(req, res))
    .delete(/*authenticateUser,*/(req, res) => serviciosController.eliminarEspecialidad(req, res))

/**
 * @swagger
 * /servicios/practica/{idPractica}:
 *     patch:
 *       summary: Modifica una práctica existente
 *       tags:
 *         - Servicios
 *       parameters:
 *         - in: path
 *           name: idPractica
 *           required: true
 *           schema:
 *             type: string
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 nombre:
 *                   type: string
 *                 duracion:
 *                   type: integer
 *       responses:
 *         200:
 *           description: Práctica actualizada correctamente.
 *     delete:
 *       summary: Elimina una práctica
 *       tags:
 *         - Servicios
 *       parameters:
 *         - in: path
 *           name: idPractica
 *           required: true
 *           schema:
 *             type: string
 *       responses:
 *         200:
 *           description: Práctica eliminada con éxito.
 */
router.route('/practica/:idPractica')
    .patch(/*authenticateUser,*/(req, res) => serviciosController.modificarPractica(req, res))
    .delete(/*authenticateUser,*/(req, res) => serviciosController.eliminarPractica(req, res))

export default router