import { Router } from "express"
import { ServiciosController } from "../controllers/serviciosController.js"
import {authenticateUser} from "../middlewares/authenticationHandler.js";

const router = Router({ mergeParams: true })  // para acceder a :id del padre
const serviciosController = ServiciosController.instance()

router.route('/especialidad')
    .post(authenticateUser,(req, res) => serviciosController.crearEspecialidad(req, res))

router.route('/practica')
    .post(authenticateUser,(req, res) => serviciosController.crearPractica(req, res))

router.route('/especialidad/:idEspecialidad')
    .patch(authenticateUser,(req, res) => serviciosController.modificarEspecialidad(req, res))
    .delete(authenticateUser,(req, res) => serviciosController.eliminarEspecialidad(req, res))

router.route('/practica/:idPractica')
    .patch(authenticateUser,(req, res) => serviciosController.modificarPractica(req, res))
    .delete(authenticateUser,(req, res) => serviciosController.eliminarPractica(req, res))

export default router