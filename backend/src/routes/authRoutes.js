import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, logout, me } from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.post(
  '/register',
  authRateLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('phone').trim().isLength({ min: 7, max: 20 }).withMessage('Valid phone number is required.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('role').isIn(['patient', 'doctor']).withMessage('Role must be patient or doctor.'),
  ],
  handleValidationErrors,
  register
);

router.post(
  '/login',
  authRateLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  handleValidationErrors,
  login
);

router.post('/logout', logout);
router.get('/me', authenticate, me);

export default router;
