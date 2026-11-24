import { Router } from 'express';
import authRoutes from './auth.routes.js';
import systemsRoutes from './systems.routes.js';
import topicsRoutes from './topics.routes.js';
import searchRoutes from './search.routes.js';
import progressRoutes from './progress.routes.js';
import structuresRoutes from './structures.routes.js';
import assetsRoutes from './assets.routes.js';

const router = Router();

// Auth routes
router.use('/auth', authRoutes);

// Learning library routes
router.use('/systems', systemsRoutes);
router.use('/topics', topicsRoutes);
router.use('/search', searchRoutes);
router.use('/progress', progressRoutes);

// 3D Anatomy Explorer routes (Phase 2C)
router.use('/structures', structuresRoutes);
router.use('/assets3d', assetsRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Anatomy AI API is running',
    timestamp: new Date().toISOString(),
    version: process.env.API_VERSION || 'v1',
  });
});

export default router;
