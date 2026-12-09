import { Router } from 'express';
import * as videoLessonsController from '../controllers/videoLessons.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Admin endpoints are registered before `/:slug` so they are never shadowed.
router.get(
  '/admin/all',
  authenticate,
  authorize('ADMIN'),
  videoLessonsController.adminListVideoLessons
);
router.post(
  '/admin',
  authenticate,
  authorize('ADMIN'),
  videoLessonsController.createVideoLesson
);
router.put(
  '/admin/:id',
  authenticate,
  authorize('ADMIN'),
  videoLessonsController.updateVideoLesson
);
router.post(
  '/admin/:id/publish',
  authenticate,
  authorize('ADMIN'),
  videoLessonsController.publishVideoLesson
);
router.post(
  '/admin/:id/archive',
  authenticate,
  authorize('ADMIN'),
  videoLessonsController.archiveVideoLesson
);

// Public catalogue
router.get('/', videoLessonsController.listVideoLessons);
router.get('/:slug/related', videoLessonsController.getRelatedVideoLessons);

// Student progress (authenticated, scoped to the token's user)
router.get('/:slug/progress', authenticate, videoLessonsController.getVideoProgress);
router.put('/:slug/progress', authenticate, videoLessonsController.saveVideoProgress);

router.get('/:slug', videoLessonsController.getVideoLesson);

export default router;
