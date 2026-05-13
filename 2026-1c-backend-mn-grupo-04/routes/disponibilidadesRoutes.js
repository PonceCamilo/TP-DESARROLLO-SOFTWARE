import { Router } from "express"
import { DisponibilidadesController } from "../controllers/disponibilidadesController.js"
import {authenticateUser} from "../middlewares/authenticationHandler.js";

const disponibilidadesController = DisponibilidadesController.instance()

const router = Router()

router.route('/medico/:medicoId')
    .get(authenticateUser,(req, res) => disponibilidadesController.obtenerDisponibilidadesPorMedicoId(req, res))

router.route('/:id')
    .get(authenticateUser,(req, res) => disponibilidadesController.obtenerDisponibilidadPorId(req, res))
    .patch(authenticateUser,(req, res) => disponibilidadesController.modificarDisponibilidad(req, res))
    .delete(authenticateUser,(req, res) => disponibilidadesController.eliminarDisponibilidad(req, res))

router.route('/')
    .get(authenticateUser,(req, res) => disponibilidadesController.obtenerDisponibilidades(req, res))
    .post(authenticateUser,(req, res) => disponibilidadesController.crearDisponibilidad(req, res))

export default router