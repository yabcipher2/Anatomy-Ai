import { Router } from 'express';
import * as progressController from '../controllers/progress.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Every progress endpoint is scoped to the authenticated student.
router.use(authenticate);

// Aggregates used by the dashboard and the progress page.
router.get('/overview', progressController.getOverview);
router.get('/stats', progressController.getUserStats);
router.get('/quiz-attempts', progressController.getRecentQuizAttempts);

// Progress grouped by anatomy system.
router.get('/systems/:systemId', progressController.getSystemProgress);
router.get('/systems/:systemId/topics', progressController.getSystemTopicsWithProgress);

// One topic. `:topicId` accepts a topic id or its public slug.
router.get('/topics/:topicId', progressController.getTopicProgress);
router.get('/topics/:topicId/quiz-attempts', progressController.getTopicQuizAttempts);
router.post('/topics/:topicId/start', progressController.startTopic);
router.patch('/topics/:topicId', progressController.updateTopicProgress);
// Kept for the existing client; behaves like PATCH.
router.post('/topics/:topicId', progressController.updateTopicProgress);
router.post('/topics/:topicId/complete', progressController.completeTopic);

export default router;
