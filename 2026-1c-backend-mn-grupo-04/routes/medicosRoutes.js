import { Router } from "express"
import { MedicosController } from "../controllers/medicosController.js"
import serviciosRoutes from "./serviciosRoutes.js"
import { authenticateUser } from "../middlewares/authenticationHandler.js"

const router = Router()
const medicosController = MedicosController.instance()

router.use('/:id/servicios', serviciosRoutes)

/**
 * @swagger
 * /medicos/{id}:
 *     get:
 *       summary: Obtiene un médico por su ID
 *       tags:
 *         - Medicos
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *           schema:
 *             type: string
 *           description: ID del médico a buscar
 *       responses:
 *         200:
 *           description: Datos del médico encontrados.
 *         404:
 *           description: Médico no encontrado.
 *     patch:
 *       summary: Modifica los datos de un médico
 *       tags:
 *         - Medicos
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
 *                 nombre:
 *                   type: string
 *                 matricula:
 *                   type: string
 *       responses:
 *         200:
 *           description: Médico actualizado correctamente.
 *     delete:
 *       summary: Elimina un médico del sistema
 *       tags:
 *         - Medicos
 *       parameters:
 *         - in: path
 *           name: id
 *           required: true
 *           schema:
 *             type: string
 *       responses:
 *         200:
 *           description: Médico eliminado con éxito.
 */
router.route('/:id')
    .get(/*authenticateUser,*/(req, res) => medicosController.obtenerMedicoPorId(req, res))
    .patch(/*authenticateUser,*/(req, res) => medicosController.modificarMedico(req, res))
    .delete(/*authenticateUser,*/(req, res) => medicosController.eliminarMedico(req, res))

/**
 * @swagger
 * /medicos:
 *     get:
 *       summary: Lista todos los médicos
 *       tags:
 *         - Medicos
 *       responses:
 *         200:
 *           description: Lista de médicos obtenida con éxito.
 *     post:
 *       summary: Crea un nuevo médico
 *       tags:
 *         - Medicos
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 nombre:
 *                   type: string
 *                   example: "Dr. Juan Pérez"
 *                 apellido:
 *                   type: string
 *                   example: "García"
 *                 matricula:
 *                   type: string
 *                   example: "MN12345"
 *       responses:
 *         201:
 *           description: Médico creado con éxito.
 */
router.route('/')
    .get(/*authenticateUser,*/(req, res) => medicosController.obtenerMedicos(req, res))
    .post(/*authenticateUser,*/(req, res) => medicosController.crearMedico(req, res))

export default router