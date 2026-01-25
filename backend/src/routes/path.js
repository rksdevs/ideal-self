import express from 'express';
import * as pathController from '../controllers/path.js';
// import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// TODO: Re-enable auth middleware when authentication is implemented
// router.use(authMiddleware);

// Create new path
router.post('/', pathController.createPath);

// Get active path for user
router.get('/active/:userId', pathController.getActivePath);

// Get all paths for user
router.get('/user/:userId', pathController.getUserPaths);

// Check in a task
router.post('/:pathId/checkin', pathController.checkInTask);

export default router;
