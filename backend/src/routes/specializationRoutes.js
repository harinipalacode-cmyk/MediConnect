import { Router } from 'express';
import {
  listSpecializations,
  listSymptoms,
  listServices,
} from '../controllers/directoryController.js';

const router = Router();

router.get('/', listSpecializations);
router.get('/symptoms/all', listSymptoms);
router.get('/services/all', listServices);

export default router;
