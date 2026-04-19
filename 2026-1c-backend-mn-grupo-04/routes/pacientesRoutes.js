import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => res.send('Listado de pacientes: '))
router.post('/', (req, res) => res.send('Paciente creado'))
router.delete;

export default router;