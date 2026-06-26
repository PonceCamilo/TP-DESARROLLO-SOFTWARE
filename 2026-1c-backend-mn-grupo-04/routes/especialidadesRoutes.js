import { Router } from "express"
import { ServiciosController } from "../controllers/serviciosController.js"
import { authenticateUser } from "../middlewares/authenticationHandler.js"

const router = Router()
const serviciosController = ServiciosController.instance()

router.route('/')
    .get(authenticateUser,(req, res) => serviciosController.obtenerEspecialidades(req, res))
    .post(authenticateUser,(req, res) => serviciosController.crearEspecialidad(req, res))

router.route('/:idEspecialidad')
    .patch(authenticateUser,(req, res) => serviciosController.modificarEspecialidad(req, res))
    .delete(authenticateUser,(req, res) => serviciosController.eliminarEspecialidad(req, res))

router.route('/medico/:idMedico')
    .patch(authenticateUser, (req,res) => serviciosController.agregarEspecialidad(req,res))
    .delete(authenticateUser,(req, res) => serviciosController.eliminarEspecialidadDeMedico(req, res))

export default router