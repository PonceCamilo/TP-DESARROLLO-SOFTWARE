import express from "express"
import healthRouter from "./healthRoutes.js"
import disponibilidadesRoutes from "./disponibilidadesRoutes.js"
import turnosRoutes from "./turnosRoutes.js";

const router = express.Router()

router.use(healthRouter)
router.use('/disponibilidad', disponibilidadesRoutes);
router.use('/turnos', turnosRoutes);

export default router