import express from "express"
import healthRouter from "./healthRoutes.js"
import disponibilidadesRoutes from "./disponibilidadesRoutes.js"
import turnosRoutes from "./turnosRoutes.js";
import medicosRoutes from "./medicosRoutes.js";
import notificacionesRoutes from "./notificacionesRoutes.js";
import usuariosRoutes from "./usuariosRoutes.js";

const router = express.Router()

router.use(healthRouter)
router.use('/disponibilidad', disponibilidadesRoutes);
router.use('/turnos', turnosRoutes);
router.use('/medicos', medicosRoutes);
router.use('/notificaciones', notificacionesRoutes);
router.use('/usuarios', usuariosRoutes);


export default router