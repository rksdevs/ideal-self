import express from 'express';
import * as templateController from '../controllers/pathTemplate.js';
import authMiddleware from '../middleware/auth.js';
import { adminMiddleware } from '../middleware/admin.js';

const router = express.Router();

// Public routes - templates are not sensitive data
router.get('/', templateController.getTemplates);
router.get('/:id', templateController.getTemplate);

// Admin-only routes - require auth for create/update/delete
router.post('/', authMiddleware, adminMiddleware, templateController.createTemplate);
router.put('/:id', authMiddleware, adminMiddleware, templateController.updateTemplate);
router.delete('/:id', authMiddleware, adminMiddleware, templateController.deleteTemplate);

export default router;
