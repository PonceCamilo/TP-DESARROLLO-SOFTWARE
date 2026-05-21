import { Router } from "express"
import { PlanesController } from "../controllers/planesController.js"
import { authenticateUser } from "../middlewares/authenticationHandler.js"

const router = Router()
const planesController = PlanesController.instance()

router.route('/:id')
    .get(authenticateUser,(req, res) => planesController.obtenerPlanPorId(req, res))
    .patch(authenticateUser,(req, res) => planesController.modificarPlan(req, res))
    .delete(authenticateUser,(req, res) => planesController.eliminarPlan(req, res))

router.route('/')
    .get(authenticateUser,(req, res) => planesController.obtenerPlanes(req, res))
    .post(authenticateUser,(req, res) => planesController.crearPlan(req, res))

export default router