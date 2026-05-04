import { Router } from "express"
import { DisponibilidadesController } from "../controllers/disponibilidadesController.js"

const disponibilidadesController = DisponibilidadesController.instance()

const router = Router()

router.route('/medico/:medicoId')
    .get((req, res) => disponibilidadesController.obtenerDisponibilidadesPorMedicoId(req, res))

router.route('/:id')
    .get((req, res) => disponibilidadesController.obtenerDisponibilidadPorId(req, res))
    .patch((req, res) => disponibilidadesController.modificarDisponibilidad(req, res))
    .delete((req, res) => disponibilidadesController.eliminarDisponibilidad(req, res))

router.route('/')
    .get((req, res) => disponibilidadesController.obtenerDisponibilidades(req, res))
    .post((req, res) => disponibilidadesController.crearDisponibilidad(req, res))

export default router