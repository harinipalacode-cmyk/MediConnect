import { Router } from 'express';
import { body } from 'express-validator';
import { askAssistant, getAssistantSuggestions } from '../controllers/assistantController.js';
import { optionalAuthenticate } from '../middleware/authMiddleware.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.get('/suggestions', getAssistantSuggestions);
router.post(
  '/query',
  aiRateLimiter,
  optionalAuthenticate,
  [
    body('query')
      .trim()
      .isLength({ min: 3, max: 500 })
      .withMessage('Query must be between 3 and 500 characters.'),
  ],
  handleValidationErrors,
  askAssistant
);

export default router;
