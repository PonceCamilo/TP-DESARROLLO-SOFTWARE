import { Router } from "express"
import { MedicosController } from "../controllers/medicosController.js"
import serviciosRoutes from "./serviciosRoutes.js"
import { authenticateUser } from "../middlewares/authenticationHandler.js"

const router = Router()
const medicosController = MedicosController.instance()

router.use('/:id/servicios', serviciosRoutes)

router.route('/:id')
    .get(authenticateUser,(req, res) => medicosController.obtenerMedicoPorId(req, res))
    .patch(authenticateUser,(req, res) => medicosController.modificarMedico(req, res))
    .delete(authenticateUser,(req, res) => medicosController.eliminarMedico(req, res))

router.route('/')
    .get(authenticateUser,(req, res) => medicosController.obtenerMedicos(req, res))
    .post(authenticateUser,(req, res) => medicosController.crearMedico(req, res))

export default router