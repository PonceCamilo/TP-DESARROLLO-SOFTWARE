import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => res.send('Listado de médicos: '))
router.post('/', (req, res) => res.send('Médico creado'))

export default router;