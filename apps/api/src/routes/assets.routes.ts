import { Router } from 'express';
import * as assetsController from '../controllers/assets.controller.js';

const router = Router();

// Public endpoints - all GET requests available to any user
router.get('/:id', assetsController.getAssetMetadata);
router.get('/:id/download', assetsController.downloadAsset);
router.get('/quality/:level', assetsController.getAssetsByQuality);
router.get('/', assetsController.searchAssets);

// Admin endpoints for POST/PUT/DELETE will be added in future phases

export default router;
