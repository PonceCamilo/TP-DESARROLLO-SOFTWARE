import { Router } from "express"
import { ServiciosController } from "../controllers/serviciosController.js"
import { authenticateUser } from "../middlewares/authenticationHandler.js"

const router = Router()
const serviciosController = ServiciosController.instance()

router.route('/')
    .get(authenticateUser,(req, res) => serviciosController.obtenerPracticas(req, res))
    .post(authenticateUser,(req, res) => serviciosController.crearPractica(req, res))

router.route('/:idPractica')
    .patch(authenticateUser,(req, res) => serviciosController.modificarPractica(req, res))
    .delete(authenticateUser,(req, res) => serviciosController.eliminarPractica(req, res))

router.route('/medico/:idMedico')
    .patch(authenticateUser, (req,res) => serviciosController.agregarPractica(req,res))
    .delete(authenticateUser,(req, res) => serviciosController.eliminarPracticaDeMedico(req, res))

export default router