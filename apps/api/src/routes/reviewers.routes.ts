import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import * as reviewersController from '../controllers/reviewers.controller.js';

/**
 * Reviewer foundation routes.
 *
 * `authenticate` loads the current database user, so the role used by every
 * guard is the stored role. Assignment and locale scoping happen in the service.
 */

const router = Router();

const staff = [authenticate, authorize('ADMIN', 'SUPER_ADMIN')];
const superAdmin = [authenticate, authorize('SUPER_ADMIN')];

router.get('/me', authenticate, reviewersController.getMyReviewerProfile);
router.get('/me/topics', authenticate, reviewersController.getMyReviewableTopics);

router.get('/assignments', ...staff, reviewersController.listAssignments);
router.post('/assignments', ...staff, reviewersController.createAssignment);
router.delete(
  '/assignments/:assignmentId',
  ...staff,
  reviewersController.deactivateAssignment
);

router.put('/users/:userId/role', ...superAdmin, reviewersController.changeUserRole);

router.get('/audit', ...staff, reviewersController.listAuditEvents);
router.post('/overrides', ...superAdmin, reviewersController.recordOverride);

export default router;
