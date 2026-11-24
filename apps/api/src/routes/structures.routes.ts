import { Router } from 'express';
import * as structuresController from '../controllers/structures.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Public endpoints - all GET requests available to any user
router.get('/', structuresController.getStructures);
router.get('/:slug', structuresController.getStructureBySlug);
router.get('/:slug/children', structuresController.getStructureChildren);
router.get('/:slug/hierarchy', structuresController.getStructureHierarchy);
router.get('/:slug/assets', structuresController.getStructureAssets);
router.get('/:slug/labels', structuresController.getStructureLabels);
router.get('/:slug/cameras', structuresController.getStructureCameras);
router.get('/:slug/animations', structuresController.getStructureAnimations);

// Admin endpoints - POST/PUT/DELETE (not implemented in MVP)
// Will be added in future phases for content management

export default router;
