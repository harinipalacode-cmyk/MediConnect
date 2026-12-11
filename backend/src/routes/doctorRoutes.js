import { Router } from 'express';
import { listDoctors, getDoctor } from '../controllers/directoryController.js';
import { optionalAuthenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuthenticate, listDoctors);
router.get('/:id', optionalAuthenticate, getDoctor);

export default router;
