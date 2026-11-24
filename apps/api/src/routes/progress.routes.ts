import { Router } from 'express';
import * as progressController from '../controllers/progress.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// All progress endpoints require authentication
router.use(authenticate);

router.get('/stats', progressController.getUserStats);
router.get('/systems/:systemId', progressController.getSystemProgress);
router.get('/systems/:systemId/topics', progressController.getSystemTopicsWithProgress);
router.get('/topics/:topicId', progressController.getTopicProgress);
router.post('/topics/:topicId', progressController.updateTopicProgress);
router.post('/topics/:topicId/complete', progressController.completeTopic);

export default router;
