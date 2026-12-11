import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAdminOverview,
  adminCreateDoctor,
  adminUpdateDoctor,
  adminVerifyDoctor,
  adminDeleteDoctor,
  adminCreateHospital,
  adminUpdateHospital,
  adminDeleteHospital,
  adminCreateSpecialization,
  adminDeleteSpecialization,
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/overview', getAdminOverview);

router.post(
  '/doctors',
  [
    body('name').trim().notEmpty(),
    body('email').isEmail(),
    body('specializationId').trim().notEmpty(),
    body('hospitalId').trim().notEmpty(),
    body('qualifications').trim().notEmpty(),
  ],
  handleValidationErrors,
  adminCreateDoctor
);
router.put('/doctors/:id', adminUpdateDoctor);
router.patch('/doctors/:id/verify', adminVerifyDoctor);
router.delete('/doctors/:id', adminDeleteDoctor);

router.post(
  '/hospitals',
  [body('name').trim().notEmpty(), body('location').trim().notEmpty()],
  handleValidationErrors,
  adminCreateHospital
);
router.put('/hospitals/:id', adminUpdateHospital);
router.delete('/hospitals/:id', adminDeleteHospital);

router.post(
  '/specializations',
  [body('name').trim().notEmpty()],
  handleValidationErrors,
  adminCreateSpecialization
);
router.delete('/specializations/:id', adminDeleteSpecialization);

export default router;
