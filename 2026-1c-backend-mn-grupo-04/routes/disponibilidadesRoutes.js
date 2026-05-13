import { Router } from "express"
import { DisponibilidadesController } from "../controllers/disponibilidadesController.js"
import {authenticateUser} from "../middlewares/authenticationHandler.js";

const disponibilidadesController = DisponibilidadesController.instance()

const router = Router()

/**
 * @swagger
 * /disponibilidades/medico/{medicoId}:
 *     get:
 *       summary: Obtiene todas las disponibilidades de un médico específico
 *       tags:
 *         - Disponibilidades
 *       parameters:
 *         - in: path
 *           name: medicoId
 *           required: true
 *           schema:
 *             type: string
 *           description: ID del médico a consultar
 *       responses:
 *         200:
 *           description: Disponibilidades del médico encontradas.
 */
router.route('/medico/:medicoId')
    .get(/*authenticateUser,*/(req, res) => disponibilidadesController.obtenerDisponibilidadesPorMedicoId(req, res))

/**
 * @swagger
 * /disponibilidades/{id}:
 *     get:
 *       summary: Obtiene una disponibilidad específica por su ID
 *       tags:
 *         - Disponibilidades
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *           schema:
 *             type: string
 *       responses:
 *         200:
 *           description: Datos de la disponibilidad encontrados.
 *     patch:
 *       summary: Modifica una disponibilidad horaria existente
 *       tags:
 *         - Disponibilidades
 *       parameters:
 *         - in: path
 *           name: id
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
 *                 horaDesde:
 *                   type: string
 *                 horaHasta:
 *                   type: string
 *       responses:
 *         200:
 *           description: Disponibilidad actualizada correctamente.
 *     delete:
 *       summary: Elimina una disponibilidad horaria
 *       tags:
 *         - Disponibilidades
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *           schema:
 *             type: string
 *       responses:
 *         200:
 *           description: Disponibilidad eliminada con éxito.
 */
router.route('/:id')
    .get(/*authenticateUser,*/(req, res) => disponibilidadesController.obtenerDisponibilidadPorId(req, res))
    .patch(/*authenticateUser,*/(req, res) => disponibilidadesController.modificarDisponibilidad(req, res))
    .delete(/*authenticateUser,*/(req, res) => disponibilidadesController.eliminarDisponibilidad(req, res))

/**
 * @swagger
 * /disponibilidades:
 *     get:
 *       summary: Obtiene todas las disponibilidades horarias
 *       tags:
 *         - Disponibilidades
 *       responses:
 *         200:
 *           description: Lista de disponibilidades obtenida con éxito.
 *     post:
 *       summary: Crea una nueva disponibilidad horaria para un médico
 *       tags:
 *         - Disponibilidades
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 medicoId:
 *                   type: string
 *                 diaSemana:
 *                   type: string
 *                   example: "LUNES"
 *                 horaDesde:
 *                   type: string
 *                   example: "08:00"
 *                 horaHasta:
 *                   type: string
 *                   example: "12:00"
 *       responses:
 *         201:
 *           description: Disponibilidad creada con éxito.
 */
router.route('/')
    .get(/*authenticateUser,*/(req, res) => disponibilidadesController.obtenerDisponibilidades(req, res))
    .post(/*authenticateUser,*/(req, res) => disponibilidadesController.crearDisponibilidad(req, res))

export default router