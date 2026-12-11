import { Router } from 'express';
import { fetchAnalytics } from '../controllers/analyticsController.js';

const router = Router();

router.get('/', fetchAnalytics);

export default router;
