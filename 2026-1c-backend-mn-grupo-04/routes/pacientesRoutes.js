import { Router } from "express"
import { PacientesController } from "../controllers/pacientesController.js"
import { authenticateUser } from "../middlewares/authenticationHandler.js"

const router = Router()
const pacientesController = PacientesController.instance()

router.route('/:id')
    .get(authenticateUser,(req, res) => pacientesController.obtenerPacientePorId(req, res))
    .patch(authenticateUser,(req, res) => pacientesController.modificarPaciente(req, res))
    .delete(authenticateUser,(req, res) => pacientesController.eliminarPaciente(req, res))

router.route('/')
    .get(authenticateUser,(req, res) => pacientesController.obtenerPacientes(req, res))
    .post(authenticateUser,(req, res) => pacientesController.crearPaciente(req, res))

export default router