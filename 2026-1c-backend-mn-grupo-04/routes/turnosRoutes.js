import { Router } from "express";
import { TurnosController } from "../controllers/turnosController.js";

const turnosController = TurnosController.instance();
const router = Router();

/**
 * @swagger
 * tags:
 * - name: Turnos
 * description: Gestión de turnos médicos
 */

/**
 * @swagger
 * /turnos:
 *   get:
 *     summary: Obtiene todos los turnos
 *     tags:
 *       - Turnos
 *     parameters:
 *       - in: query
 *         name: idMedico
 *         required: false
 *         schema:
 *           type: string
 *         description: ID del médico para filtrar la lista de turnos
 *         example: "645a1b..."
 *     responses:
 *       200:
 *         description: Lista de turnos obtenida con éxito.
 *
 *   post:
 *     summary: Crea un nuevo turno
 *     tags:
 *       - Turnos
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pacienteId:
 *                 type: string
 *               medicoId:
 *                 type: string
 *               fechaHora:
 *                 type: string
 *                 format: date-time
 *     delete:
 *       summary: Elimina todos los turnos registrados
 *       tags:
 *         - Turnos
 *       responses:
 *         200:
 *           description: Todos los turnos fueron eliminados correctamente.
 */
router.route('/')
    .get((req, res, next) => turnosController.obtenerTurnos(req, res, next))
    .post((req, res, next) => turnosController.crearNuevoTurno(req, res, next))
    .delete((req, res, next) => turnosController.borrarTodo(req, res, next))

/**
 * @swagger
 * /turnos/medico/{id}:
 *     get:
 *       summary: Obtiene los turnos de un médico específico
 *       tags:
 *         - Turnos
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *           schema:
 *             type: string
 *           description: ID del médico a consultar
 *       responses:
 *         200:
 *           description: Lista de turnos del médico obtenida con éxito.
 */
router.route('/medico/:id')
    .get((req, res, next) => turnosController.obtenerTurnosPorIdMedico(req, res, next))

/**
 *  @swagger
 *  /turnos/muestras:
 *     post:
 *       summary: Carga datos iniciales (semilla) de turnos
 *       tags:
 *         - Turnos
 *       responses:
 *         201:
 *           description: Muestras de turnos cargadas correctamente en el sistema.
 */
router.route('/muestras')
    .post((req, res, next) => turnosController.cargarMuestras(req, res, next))

/**
 * @swagger
 * /turnos/{id}:
 *     get:
 *       summary: Obtiene un turno por su ID
 *       tags:
 *         - Turnos
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *           schema:
 *             type: string
 *           description: ID del turno a buscar
 *       responses:
 *         200:
 *           description: Datos del turno encontrados con éxito.
 *     patch:
 *       summary: Modifica el estado de un turno
 *       tags:
 *         - Turnos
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
 *                 estado:
 *                   type: string
 *                   example: "CANCELADO"
 *       responses:
 */
router.route('/:id')
    .get((req, res, next) => turnosController.obtenerTurnoPorId(req, res, next))
    .patch((req, res, next) => turnosController.modificarEstadoTurno(req, res, next));

/**
 * /turnos/disponibles:
 *     get:
 *       summary: Genera turnos disponibles para un médico
 *       tags:
 *         - Turnos
 *       responses:
 *         200:
 *           description: Lista de turnos generados según la agenda del médico.
 */
router.route('/disponibles')
    .get((req, res, next) => turnosController.generarTurnosParaMedico(req, res, next));

/**
 * @swagger
 * /turnos/{id}/reservar:
 *     patch:
 *       summary: Reserva un turno específico para un paciente
 *       tags:
 *         - Turnos
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *           schema:
 *             type: string
 *       responses:
 *         200:
 *           description: El turno ha sido reservado con éxito.
 */
router.route('/:id/reservar')
    .patch((req, res, next) => turnosController.reservarTurno(req, res, next));

export default router;