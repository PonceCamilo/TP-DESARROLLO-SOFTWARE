import express from "express"
import healthRouter from "./healthRoutes.js"
import disponibilidadesRoutes from "./disponibilidadesRoutes.js"

const router = express.Router()

router.use(healthRouter)
router.use('/disponibilidad', disponibilidadesRoutes);

export default router