import { Router } from "express"
import { SedesController } from "../controllers/sedesController.js"
import { authenticateUser } from "../middlewares/authenticationHandler.js"

const router = Router()
const sedesController = SedesController.instance()

router.route('/')
    .get(authenticateUser, (req, res) => sedesController.obtenerSedes(req, res))
    .post(authenticateUser,(req, res) => sedesController.crearSede(req, res))

router.route('/:idMedico')
    .patch(authenticateUser,(req, res) => sedesController.insertarSede(req, res))

router.route('/:idMedico/:idSede')
    .delete(authenticateUser, (req, res) => sedesController.quitarSede(req, res));

export default router