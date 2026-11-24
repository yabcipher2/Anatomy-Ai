import { Router } from 'express';
import * as topicsController from '../controllers/topics.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Public endpoints
router.get('/', topicsController.getAllTopics);
router.get('/:topicId', topicsController.getTopic);
router.get('/:topicId/structures', topicsController.getTopicStructures);

// Admin endpoints
router.post('/', authenticate, authorize('ADMIN'), topicsController.createTopic);
router.put('/:topicId', authenticate, authorize('ADMIN'), topicsController.updateTopic);
router.post('/:topicId/publish', authenticate, authorize('ADMIN'), topicsController.publishTopic);

export default router;
