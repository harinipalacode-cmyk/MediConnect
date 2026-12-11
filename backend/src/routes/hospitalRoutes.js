import { Router } from 'express';
import { listHospitals, getHospital } from '../controllers/directoryController.js';
import { optionalAuthenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuthenticate, listHospitals);
router.get('/:id', optionalAuthenticate, getHospital);

export default router;
