import express from "express"
import healthRouter from "./healthRoutes.js"
import swaggerRoutes from "./swaggerRoutes.js";
import disponibilidadesRoutes from "./disponibilidadesRoutes.js"
import turnosRoutes from "./turnosRoutes.js";
import medicosRoutes from "./medicosRoutes.js";
import practicasRoutes from "./practicasRoutes.js";
import especialidadesRoutes from "./especialidadesRoutes.js";
import notificacionesRoutes from "./notificacionesRoutes.js";
import usuariosRoutes from "./usuariosRoutes.js";
import sedesRoutes from "./sedesRoutes.js";
import pacientesRoutes from "./pacientesRoutes.js";
import obrasSocialesRoutes from "./obrasSocialesRoutes.js";
import planesRoutes from "./planesRoutes.js";
import morgan from "morgan";
import authRoutes from "./authRoutes.js";

const router = express.Router()

router.use(express.json())
router.use(express.urlencoded({ extended: true }))
router.use(morgan('dev'))
router.use(healthRouter)
router.use("/docs", swaggerRoutes)
router.use('/disponibilidades', disponibilidadesRoutes);
router.use('/turnos', turnosRoutes);
router.use('/medicos', medicosRoutes);
router.use('/practicas', practicasRoutes);
router.use('/especialidades', especialidadesRoutes);
router.use('/notificaciones', notificacionesRoutes);
router.use('/usuarios', usuariosRoutes);
router.use('/sedes', sedesRoutes);
router.use('/pacientes', pacientesRoutes);
router.use('/obras-sociales', obrasSocialesRoutes);
router.use('/planes', planesRoutes);
router.use('/api/auth', authRoutes);

export default router