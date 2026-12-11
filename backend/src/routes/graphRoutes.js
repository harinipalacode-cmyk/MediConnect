import { Router } from 'express';
import { fetchGraph, fetchPath, fetchMetadata } from '../controllers/graphController.js';

const router = Router();

router.get('/', fetchGraph);
router.get('/path', fetchPath);
router.get('/metadata', fetchMetadata);

export default router;
