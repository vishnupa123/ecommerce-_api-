import { body, param } from 'express-validator';
import mongoose from 'mongoose';

// 
export const validateCreateOrder = [
    body('orderItems')
        .isArray({ min: 1 }).withMessage('Order items must be a non-empty array'),
    
    body('orderItems.*.product')
        .notEmpty().withMessage('Product ID is required for each item')
        .custom((value) => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error('Invalid product ID format');
            }
            return true;
        }),
    
    body('orderItems.*.quantity')
        .isInt({ min: 1 }).withMessage('Quantity must be at least 1 for each item'),
    
    body('shippingAddress')
        .notEmpty().withMessage('Shipping address is required')
        .isObject().withMessage('Shipping address must be an object')
];

// 
export const validateOrderStatusUpdate = [
    param('id')
        .custom((value) => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error('Invalid order ID format');
            }
            return true;
        }),
    
    body('status')
        .notEmpty().withMessage('Status is required')
        .isIn(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'])
        .withMessage('Invalid status value')
];