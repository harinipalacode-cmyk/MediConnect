import { Router } from 'express';
import { body } from 'express-validator';
import { patientDashboard, addPatientSymptom } from '../controllers/directoryController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.get('/dashboard', authenticate, authorize('patient', 'doctor', 'admin'), patientDashboard);
router.post(
  '/symptoms',
  authenticate,
  authorize('patient', 'admin'),
  [body('symptomId').trim().notEmpty().withMessage('symptomId is required.')],
  handleValidationErrors,
  addPatientSymptom
);

export default router;
