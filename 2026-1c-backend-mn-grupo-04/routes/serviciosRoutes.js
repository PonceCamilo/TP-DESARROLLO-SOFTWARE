import { Router } from "express"
import { ServiciosController } from "../controllers/serviciosController.js"

const router = Router({ mergeParams: true })  // para acceder a :id del padre
const serviciosController = ServiciosController.instance()

router.route('/especialidad')
    .post((req, res) => serviciosController.crearEspecialidad(req, res))

router.route('/practica')
    .post((req, res) => serviciosController.crearPractica(req, res))

router.route('/especialidad/:idEspecialidad')
    .patch((req, res) => serviciosController.modificarEspecialidad(req, res))
    .delete((req, res) => serviciosController.eliminarEspecialidad(req, res))

router.route('/practica/:idPractica')
    .patch((req, res) => serviciosController.modificarPractica(req, res))
    .delete((req, res) => serviciosController.eliminarPractica(req, res))

export default router