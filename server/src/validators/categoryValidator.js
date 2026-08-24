import { body } from 'express-validator';
import mongoose from 'mongoose';

export const validateCreateCategory = [
    body('name')
        .trim()
        .notEmpty().withMessage('Category name is required')
        .isLength({ min: 2 }).withMessage('Category name must be at least 2 characters long'),
    
    body('parent')
        .optional({ nullable: true })
        .custom((value) => {
            if (value && !mongoose.Types.ObjectId.isValid(value)) {
                throw new Error('Invalid parent category ID format');
            }
            return true;
        })
];