import { Router } from "express"
import { SedesController } from "../controllers/sedesController.js"
import { authenticateUser } from "../middlewares/authenticationHandler.js"

const router = Router()
const sedesController = SedesController.instance()

/**
 * @swagger
 * tags:
 * - name: Sedes
 * description: Gestión de sedes médicas
 */

/**
 * @swagger
 * /sedes:
 *   post:
 *     summary: Crea una nueva sede
 *     tags:
 *       - Sedes
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Sede Centro"
 *     responses:
 *       201:
 *         description: Sede creada correctamente.
 *       400:
 *         description: Faltan campos requeridos o la sede ya existe.
 */

router.route('/')
    .post(/*authenticateUser,*/(req, res) => sedesController.crearSede(req, res))

/**
 * @swagger
 * /sedes/{idMedico}:
 *   patch:
 *     summary: Inserta una sede a un médico
 *     tags:
 *       - Sedes
 *     parameters:
 *       - in: path
 *         name: idMedico
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del médico al que se le asigna la sede
 *         example: "645a1b..."
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "Sede Centro"
 *     responses:
 *       200:
 *         description: Sede asignada al médico correctamente.
 *       404:
 *         description: Médico o sede no encontrada.
 */

router.route('/:idMedico')
    .patch(/*authenticateUser,*/(req, res) => sedesController.insertarSede(req, res))

export default router