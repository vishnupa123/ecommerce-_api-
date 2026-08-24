import express from 'express';
import { 
    getUserProfile, 
    updateUserProfile, 
    getAllUsers, 
    toggleUserStatus, 
    getActiveUsers, 
    getDeactivatedUsers, 
    getUserById 
} from '../controllers/userController.js';
import { verifyToken, verifyAdmin } from '../middleware/authMiddleware.js';
import { validateUpdateUserProfile, validateUserId } from '../validators/userValidator.js';
import { validateResult } from '../middleware/validateMiddleware.js';

const router = express.Router();

// User profile routes
router.route('/profile')
    .get(verifyToken, getUserProfile)
    .put(verifyToken, validateUpdateUserProfile, validateResult, updateUserProfile);

// Admin user management routes
router.get('/', verifyToken, verifyAdmin, getAllUsers);
router.get('/active', verifyToken, verifyAdmin, getActiveUsers);
router.get('/deactivated', verifyToken, verifyAdmin, getDeactivatedUsers);

router.patch('/:id/status', verifyToken, verifyAdmin, validateUserId, validateResult, toggleUserStatus);
router.get('/:id', verifyToken, verifyAdmin, validateUserId, validateResult, getUserById);

export default router;