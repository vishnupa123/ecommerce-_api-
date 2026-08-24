import { body, param } from 'express-validator';
import mongoose from 'mongoose';

// (updateUserProfile)
export const validateUpdateUserProfile = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
    
    body('email')
        .optional()
        .trim()
        .isEmail().withMessage('Please provide a valid email address')
        .normalizeEmail(),
    
    body('password')
        .optional()
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
];

//  (Admin routes)
export const validateUserId = [
    param('id')
        .custom((value) => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error('Invalid user ID format');
            }
            return true;
        })
];