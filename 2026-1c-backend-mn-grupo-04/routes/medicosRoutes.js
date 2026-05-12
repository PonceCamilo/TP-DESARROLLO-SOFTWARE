import { Router } from "express"
import { MedicosController } from "../controllers/medicosController.js"
import serviciosRoutes from "./serviciosRoutes.js"

const router = Router()
const medicosController = MedicosController.instance()

router.use('/:id/servicios', serviciosRoutes)

router.route('/:id')
    .get((req, res) => medicosController.obtenerMedicoPorId(req, res))
    .patch((req, res) => medicosController.modificarMedico(req, res))
    .delete((req, res) => medicosController.eliminarMedico(req, res))

router.route('/')
    .get((req, res) => medicosController.obtenerMedicos(req, res))
    .post((req, res) => medicosController.crearMedico(req, res))

export default router