import { Router } from 'express';
import * as systemsController from '../controllers/systems.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Public endpoints
router.get('/', systemsController.getSystems);
router.get('/:slug', systemsController.getSystemBySlug);
router.get('/:systemId/topics', systemsController.getSystemTopics);

// Admin endpoints
router.post('/', authenticate, authorize('ADMIN'), systemsController.createSystem);
router.put('/:id', authenticate, authorize('ADMIN'), systemsController.updateSystem);

export default router;
