import express from "express"
import healthRouter from "./healthRoutes.js"
import disponibilidadesRoutes from "./disponibilidadesRoutes.js"
import turnosRoutes from "./turnosRoutes.js";
import medicosRoutes from "./medicosRoutes.js";

const router = express.Router()

router.use(healthRouter)
router.use('/disponibilidad', disponibilidadesRoutes);
router.use('/turnos', turnosRoutes);
router.use('/medicos', medicosRoutes);

export default router