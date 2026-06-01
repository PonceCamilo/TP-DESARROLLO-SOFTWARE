import { Router } from "express"
import { ObrasSocialesController } from "../controllers/obrasSocialesController.js"
import { authenticateUser } from "../middlewares/authenticationHandler.js"

const router = Router()
const obrasSocialesController = ObrasSocialesController.instance()

router.route('/:id')
    .get(authenticateUser,(req, res) => obrasSocialesController.obtenerObraSocialPorId(req, res))
    .patch(authenticateUser,(req, res) => obrasSocialesController.modificarObraSocial(req, res))
    .delete(authenticateUser,(req, res) => obrasSocialesController.eliminarObraSocial(req, res))

router.route('/')
    .get(authenticateUser,(req, res) => obrasSocialesController.obtenerObrasSociales(req, res))
    .post(authenticateUser,(req, res) => obrasSocialesController.crearObraSocial(req, res))

export default router