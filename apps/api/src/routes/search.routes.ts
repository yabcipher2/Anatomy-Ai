import { Router } from 'express';
import * as searchController from '../controllers/search.controller.js';

const router = Router();

// Public endpoints
router.get('/', searchController.search);
router.get('/topics', searchController.searchTopics);
router.get('/structures', searchController.searchStructures);

export default router;
