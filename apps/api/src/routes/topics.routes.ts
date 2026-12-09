import { Router } from 'express';
import * as topicsController from '../controllers/topics.controller.js';
import * as adminTopicsController from '../controllers/adminTopics.controller.js';
import { authenticate, authenticateOptional, authorize } from '../middleware/auth.js';

const router = Router();

// Admin endpoints are registered before `/:topicId` so they are never shadowed
// by the public slug route. Only ADMIN / SUPER_ADMIN tokens reach them.
const requireAdmin = [authenticate, authorize('ADMIN', 'SUPER_ADMIN')];

router.get('/admin/all', requireAdmin, adminTopicsController.adminListTopics);
router.post('/admin', requireAdmin, adminTopicsController.adminCreateTopic);
router.get('/admin/:topicId/validation', requireAdmin, adminTopicsController.adminValidateTopic);
router.get('/admin/:topicId', requireAdmin, adminTopicsController.adminGetTopic);
router.put('/admin/:topicId', requireAdmin, adminTopicsController.adminUpdateTopic);
router.post('/admin/:topicId/publish', requireAdmin, adminTopicsController.adminPublishTopic);
router.post('/admin/:topicId/unpublish', requireAdmin, adminTopicsController.adminUnpublishTopic);

// Public endpoints
router.get('/', topicsController.getAllTopics);
router.get('/:topicId', topicsController.getTopic);
router.get('/:topicId/structures', topicsController.getTopicStructures);

// Published-only quiz grading. The answer key never reaches the client. A
// signed-in student gets an attempt record; anonymous callers get a grade only.
router.post(
  '/:topicId/quiz/:blockId/check',
  authenticateOptional,
  topicsController.checkTopicQuiz
);

// Draft preview is the only way to read an unpublished topic.
router.get(
  '/:topicId/preview',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  topicsController.previewTopic
);
router.post('/', authenticate, authorize('ADMIN'), topicsController.createTopic);
router.put('/:topicId', authenticate, authorize('ADMIN'), topicsController.updateTopic);
router.post('/:topicId/publish', authenticate, authorize('ADMIN'), topicsController.publishTopic);

export default router;
