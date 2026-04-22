import { Router } from 'express';

const router = Router();

import turnosRoutes from "./turnosRoutes.js";
//import medicosRoutes from "./medicosRoutes.js";
//import pacientesRoutes from "./pacientesRoutes.js";

router.use('/turnos', turnosRoutes);
//router.use('/medicos', medicosRoutes);
//router.use('/pacientes', pacientesRoutes);

export default router;